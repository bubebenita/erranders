
CREATE OR REPLACE FUNCTION public.create_payment_attempt(
    p_assignment_id uuid,
    p_customer_id uuid,
    p_provider_reference text,
    p_platform_fee_kobo bigint DEFAULT 0
)
RETURNS TABLE(
    payment_id uuid,
    provider_reference text,
    task_amount_kobo bigint,
    platform_fee_kobo bigint,
    total_amount_kobo bigint,
    currency text,
    attempt_number integer
)
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
    v_customer_id UUID;
    v_tasker_id UUID;
    v_assignment_status TEXT;
    v_agreement_amount NUMERIC;
    v_agreement_currency TEXT;
    v_agreement_status TEXT;
    v_task_amount_kobo BIGINT;
    v_platform_fee_kobo BIGINT;
    v_attempt_number INTEGER;
    v_payment public.payments%ROWTYPE;
BEGIN
    IF p_assignment_id IS NULL OR p_customer_id IS NULL THEN
        RAISE EXCEPTION 'Assignment and customer are required.';
    END IF;

    IF p_provider_reference IS NULL
       OR length(p_provider_reference) > 100
       OR p_provider_reference !~ '^[A-Za-z0-9._=-]+$' THEN
        RAISE EXCEPTION 'Invalid payment reference.';
    END IF;

    SELECT
        a.customer_id,
        a.tasker_id,
        a.status,
        pa.amount,
        pa.currency,
        pa.status
    INTO
        v_customer_id,
        v_tasker_id,
        v_assignment_status,
        v_agreement_amount,
        v_agreement_currency,
        v_agreement_status
    FROM public.task_assignments AS a
    JOIN public.price_agreements AS pa
      ON pa.id = a.price_agreement_id
     AND pa.errand_id = a.errand_id
     AND pa.customer_id = a.customer_id
     AND pa.tasker_id = a.tasker_id
    WHERE a.id = p_assignment_id
    FOR UPDATE OF a;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Assignment or accepted price agreement not found.';
    END IF;

    IF v_customer_id <> p_customer_id THEN
        RAISE EXCEPTION 'You are not authorized to pay for this assignment.';
    END IF;

    IF v_assignment_status <> 'assigned' THEN
        RAISE EXCEPTION 'This assignment is not eligible for payment.';
    END IF;

    IF v_agreement_status <> 'accepted' OR v_agreement_currency <> 'NGN' THEN
        RAISE EXCEPTION 'The accepted price agreement is invalid.';
    END IF;

    IF v_agreement_amount IS NULL
       OR v_agreement_amount <= 0
       OR v_agreement_amount * 100 <> trunc(v_agreement_amount * 100)
       OR v_agreement_amount * 100 > 9223372036854775807 THEN
        RAISE EXCEPTION 'Invalid accepted task amount.';
    END IF;

    v_task_amount_kobo := (v_agreement_amount * 100)::BIGINT;

    -- Erranders charges 5% only when the full agreed task price is at least ₦1,000.
    -- The fee is rounded to the nearest kobo and calculated here, never trusted from the caller.
    v_platform_fee_kobo := CASE
        WHEN v_task_amount_kobo >= 100000
            THEN round(v_task_amount_kobo::NUMERIC * 0.05)::BIGINT
        ELSE 0
    END;

    IF EXISTS (
        SELECT 1
        FROM public.payments AS p
        WHERE p.assignment_id = p_assignment_id
          AND p.status IN ('successful', 'partially_refunded', 'refunded')
    ) THEN
        RAISE EXCEPTION 'This assignment already has a successful payment.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.payments AS p
        WHERE p.assignment_id = p_assignment_id
          AND p.status IN ('initiated', 'pending')
    ) THEN
        RAISE EXCEPTION 'An active payment attempt already exists for this assignment.';
    END IF;

    SELECT COALESCE(MAX(p.attempt_number), 0) + 1
    INTO v_attempt_number
    FROM public.payments AS p
    WHERE p.assignment_id = p_assignment_id;

    INSERT INTO public.payments (
        assignment_id,
        customer_id,
        tasker_id,
        provider,
        provider_reference,
        currency,
        task_amount_kobo,
        platform_fee_kobo,
        customer_processing_fee_kobo,
        total_amount_kobo,
        status,
        attempt_number,
        expires_at
    )
    VALUES (
        p_assignment_id,
        v_customer_id,
        v_tasker_id,
        'paystack',
        p_provider_reference,
        'NGN',
        v_task_amount_kobo,
        v_platform_fee_kobo,
        0,
        v_task_amount_kobo + v_platform_fee_kobo,
        'initiated',
        v_attempt_number,
        now() + interval '15 minutes'
    )
    RETURNING * INTO v_payment;

    RETURN QUERY
    SELECT
        v_payment.id,
        v_payment.provider_reference,
        v_payment.task_amount_kobo,
        v_payment.platform_fee_kobo,
        v_payment.total_amount_kobo,
        v_payment.currency,
        v_payment.attempt_number;
END;
$function$;

CREATE OR REPLACE FUNCTION public.enforce_payment_platform_commission()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
    v_expected_fee BIGINT;
BEGIN
    v_expected_fee := CASE
        WHEN NEW.task_amount_kobo >= 100000
            THEN round(NEW.task_amount_kobo::NUMERIC * 0.05)::BIGINT
        ELSE 0
    END;

    IF NEW.platform_fee_kobo IS DISTINCT FROM v_expected_fee THEN
        RAISE EXCEPTION 'Platform commission does not match the Erranders pricing rule.';
    END IF;

    RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION public.enforce_payment_platform_commission() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS enforce_payment_platform_commission ON public.payments;
CREATE TRIGGER enforce_payment_platform_commission
BEFORE INSERT ON public.payments
FOR EACH ROW
EXECUTE FUNCTION public.enforce_payment_platform_commission();
;
