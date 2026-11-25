
ALTER TABLE public.payment_refunds
    ADD COLUMN provider_failure_reason text,
    ADD COLUMN failed_at timestamptz;

ALTER TABLE public.payment_refunds
    ADD CONSTRAINT payment_refunds_provider_failure_reason_length_check
    CHECK (
      provider_failure_reason IS NULL
      OR char_length(provider_failure_reason) <= 1000
    );

CREATE OR REPLACE FUNCTION public.record_payment_refund_failure(
    p_refund_id uuid,
    p_failure_reason text
)
RETURNS void
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
    v_jwt_role text;
    v_payment_id uuid;
    v_refund public.payment_refunds%ROWTYPE;
BEGIN
    v_jwt_role := coalesce(
        nullif(current_setting('request.jwt.claim.role', true), ''),
        nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'
    );

    IF v_jwt_role IS DISTINCT FROM 'service_role' THEN
        RAISE EXCEPTION 'Service role access required';
    END IF;

    IF p_refund_id IS NULL THEN
        RAISE EXCEPTION 'Refund ID is required';
    END IF;

    IF p_failure_reason IS NULL
       OR char_length(trim(p_failure_reason)) NOT BETWEEN 1 AND 1000 THEN
        RAISE EXCEPTION 'A provider failure reason between 1 and 1000 characters is required';
    END IF;

    SELECT payment_id
      INTO v_payment_id
      FROM public.payment_refunds
     WHERE id = p_refund_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Refund record not found';
    END IF;

    -- Match the lock order used by refund finalization and admin review.
    PERFORM 1
      FROM public.payments
     WHERE id = v_payment_id
     FOR UPDATE;

    SELECT *
      INTO v_refund
      FROM public.payment_refunds
     WHERE id = p_refund_id
       AND payment_id = v_payment_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Refund record not found';
    END IF;

    IF v_refund.status = 'failed' THEN
        RETURN;
    END IF;

    IF v_refund.status <> 'pending' THEN
        RAISE EXCEPTION 'Only pending provider refunds can be marked failed';
    END IF;

    UPDATE public.payment_refunds
       SET status = 'failed',
           provider_failure_reason = trim(p_failure_reason),
           failed_at = now()
     WHERE id = p_refund_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.record_payment_refund_failure(uuid, text)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_payment_refund_failure(uuid, text)
TO service_role;

CREATE OR REPLACE FUNCTION public.retry_failed_payment_refund(
    p_request_id uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_payment_id uuid;
    v_request public.refund_requests%ROWTYPE;
    v_payment public.payments%ROWTYPE;
    v_refund public.payment_refunds%ROWTYPE;
BEGIN
    IF auth.uid() IS NULL OR NOT public.is_admin() THEN
        RAISE EXCEPTION 'Administrator access required';
    END IF;

    IF p_request_id IS NULL THEN
        RAISE EXCEPTION 'Refund request ID is required';
    END IF;

    SELECT payment_id
      INTO v_payment_id
      FROM public.refund_requests
     WHERE id = p_request_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Refund request not found';
    END IF;

    SELECT *
      INTO v_payment
      FROM public.payments
     WHERE id = v_payment_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Payment record not found';
    END IF;

    SELECT *
      INTO v_request
      FROM public.refund_requests
     WHERE id = p_request_id
       AND payment_id = v_payment_id
     FOR UPDATE;

    IF NOT FOUND
       OR v_request.status <> 'approved'
       OR v_request.payment_refund_id IS NULL THEN
        RAISE EXCEPTION 'Only an approved request with a linked refund can be retried';
    END IF;

    SELECT *
      INTO v_refund
      FROM public.payment_refunds
     WHERE id = v_request.payment_refund_id
       AND payment_id = v_payment_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Linked refund record not found';
    END IF;

    IF v_refund.status = 'pending' THEN
        -- Safe for a repeated admin action; the provider operation remains
        -- the Edge Function's responsibility.
        RETURN v_refund.id;
    END IF;

    IF v_refund.status <> 'failed' THEN
        RAISE EXCEPTION 'Only failed provider refunds can be retried';
    END IF;

    IF v_payment.status NOT IN ('successful', 'partially_refunded') THEN
        RAISE EXCEPTION 'The parent payment is no longer refundable';
    END IF;

    IF v_refund.provider_refund_reference IS NOT NULL THEN
        RAISE EXCEPTION 'A provider refund reference exists; reconcile it before retrying';
    END IF;

    -- The validation trigger re-checks the remaining refundable balance
    -- while holding the parent payment lock.
    UPDATE public.payment_refunds
       SET status = 'pending',
           provider_failure_reason = NULL,
           failed_at = NULL
     WHERE id = v_refund.id;

    RETURN v_refund.id;
END;
$function$;

REVOKE ALL ON FUNCTION public.retry_failed_payment_refund(uuid)
FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.retry_failed_payment_refund(uuid)
TO authenticated;
;
