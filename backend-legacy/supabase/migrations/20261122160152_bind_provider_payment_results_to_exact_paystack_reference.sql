
DROP FUNCTION public.apply_verified_payment_success(uuid, text, bigint, text, bigint);
DROP FUNCTION public.apply_verified_payment_failure(uuid, text, text);

CREATE OR REPLACE FUNCTION public.apply_verified_payment_success(
    p_payment_id uuid,
    p_verified_reference text,
    p_provider_transaction_id text,
    p_verified_amount_kobo bigint,
    p_currency text,
    p_merchant_processing_fee_kobo bigint DEFAULT 0
)
RETURNS integer
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
    v_jwt_role text;
    v_payment public.payments%ROWTYPE;
    v_entries_created integer;
BEGIN
    v_jwt_role := coalesce(
        nullif(current_setting('request.jwt.claim.role', true), ''),
        nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'
    );

    IF v_jwt_role IS DISTINCT FROM 'service_role' THEN
        RAISE EXCEPTION 'Service role access required';
    END IF;

    IF p_payment_id IS NULL THEN
        RAISE EXCEPTION 'Payment ID is required';
    END IF;

    IF p_verified_reference IS NULL
       OR char_length(trim(p_verified_reference)) NOT BETWEEN 1 AND 200 THEN
        RAISE EXCEPTION 'A valid provider-verified reference is required';
    END IF;

    IF p_provider_transaction_id IS NULL
       OR p_provider_transaction_id !~ '^[0-9]{1,100}$' THEN
        RAISE EXCEPTION 'A valid provider transaction ID is required';
    END IF;

    IF p_verified_amount_kobo IS NULL OR p_verified_amount_kobo <= 0 THEN
        RAISE EXCEPTION 'Verified amount must be positive';
    END IF;

    IF p_currency IS DISTINCT FROM 'NGN' THEN
        RAISE EXCEPTION 'Only NGN payments are supported';
    END IF;

    IF p_merchant_processing_fee_kobo IS NULL
       OR p_merchant_processing_fee_kobo < 0 THEN
        RAISE EXCEPTION 'Merchant processing fee cannot be negative';
    END IF;

    SELECT *
      INTO v_payment
      FROM public.payments
     WHERE id = p_payment_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Payment record not found';
    END IF;

    IF v_payment.provider <> 'paystack'
       OR v_payment.provider_reference <> trim(p_verified_reference) THEN
        RAISE EXCEPTION 'Provider or transaction reference does not match this payment attempt';
    END IF;

    IF p_verified_amount_kobo <> v_payment.total_amount_kobo
       OR p_currency <> v_payment.currency THEN
        RAISE EXCEPTION 'Provider-verified amount or currency does not match the payment';
    END IF;

    IF v_payment.status IN ('successful', 'partially_refunded', 'refunded') THEN
        IF v_payment.provider_transaction_id
               IS DISTINCT FROM p_provider_transaction_id
           OR v_payment.verified_at IS NULL
           OR v_payment.merchant_processing_fee_kobo
               IS DISTINCT FROM p_merchant_processing_fee_kobo THEN
            RAISE EXCEPTION 'Payment was already verified with different provider details';
        END IF;

        IF v_payment.status = 'successful' THEN
            RETURN public.post_payment_to_ledger(p_payment_id);
        END IF;

        RETURN 0;
    END IF;

    IF v_payment.status NOT IN ('initiated', 'pending') THEN
        RAISE EXCEPTION 'Payment is already in a terminal failure state; manual reconciliation is required';
    END IF;

    UPDATE public.payments
       SET status = 'successful',
           provider_transaction_id = p_provider_transaction_id,
           verified_at = now(),
           customer_processing_fee_kobo = 0,
           merchant_processing_fee_kobo = p_merchant_processing_fee_kobo,
           total_amount_kobo = task_amount_kobo + platform_fee_kobo,
           failure_reason = NULL
     WHERE id = p_payment_id;

    v_entries_created := public.post_payment_to_ledger(p_payment_id);
    RETURN v_entries_created;
END;
$function$;

REVOKE ALL ON FUNCTION public.apply_verified_payment_success(uuid, text, text, bigint, text, bigint)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_verified_payment_success(uuid, text, text, bigint, text, bigint)
TO service_role;

CREATE OR REPLACE FUNCTION public.apply_verified_payment_failure(
    p_payment_id uuid,
    p_verified_reference text,
    p_provider_status text,
    p_failure_reason text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
    v_jwt_role text;
    v_payment public.payments%ROWTYPE;
    v_internal_status text;
BEGIN
    v_jwt_role := coalesce(
        nullif(current_setting('request.jwt.claim.role', true), ''),
        nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'
    );

    IF v_jwt_role IS DISTINCT FROM 'service_role' THEN
        RAISE EXCEPTION 'Service role access required';
    END IF;

    IF p_payment_id IS NULL THEN
        RAISE EXCEPTION 'Payment ID is required';
    END IF;

    IF p_verified_reference IS NULL
       OR char_length(trim(p_verified_reference)) NOT BETWEEN 1 AND 200 THEN
        RAISE EXCEPTION 'A valid provider-verified reference is required';
    END IF;

    IF p_provider_status NOT IN ('failed', 'abandoned') THEN
        RAISE EXCEPTION 'Only provider-confirmed failed or abandoned statuses can be applied';
    END IF;

    IF p_failure_reason IS NOT NULL
       AND char_length(trim(p_failure_reason)) > 1000 THEN
        RAISE EXCEPTION 'Payment failure reason is too long';
    END IF;

    SELECT *
      INTO v_payment
      FROM public.payments
     WHERE id = p_payment_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Payment record not found';
    END IF;

    IF v_payment.provider <> 'paystack'
       OR v_payment.provider_reference <> trim(p_verified_reference) THEN
        RAISE EXCEPTION 'Provider or transaction reference does not match this payment attempt';
    END IF;

    v_internal_status :=
        CASE p_provider_status
            WHEN 'failed' THEN 'failed'
            WHEN 'abandoned' THEN 'cancelled'
        END;

    IF v_payment.status IN ('failed', 'cancelled') THEN
        RETURN public.release_cancelled_assignment_after_payment_resolution(
            v_payment.assignment_id
        );
    END IF;

    IF v_payment.status NOT IN ('initiated', 'pending') THEN
        RAISE EXCEPTION 'A successful or refunded payment cannot be marked as failed';
    END IF;

    UPDATE public.payments
       SET status = v_internal_status,
           failure_reason = nullif(trim(p_failure_reason), '')
     WHERE id = p_payment_id;

    RETURN public.release_cancelled_assignment_after_payment_resolution(
        v_payment.assignment_id
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.apply_verified_payment_failure(uuid, text, text, text)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_verified_payment_failure(uuid, text, text, text)
TO service_role;
;
