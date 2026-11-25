
ALTER TABLE public.payments
  ADD COLUMN merchant_processing_fee_kobo bigint NOT NULL DEFAULT 0;

ALTER TABLE public.payments
  ADD CONSTRAINT payments_merchant_processing_fee_kobo_check
  CHECK (merchant_processing_fee_kobo >= 0);

ALTER TABLE public.payment_ledger_entries
  DROP CONSTRAINT payment_ledger_entries_entry_type_check;

ALTER TABLE public.payment_ledger_entries
  ADD CONSTRAINT payment_ledger_entries_entry_type_check
  CHECK (entry_type = ANY (ARRAY[
    'payment_collected'::text,
    'platform_fee'::text,
    'processing_fee'::text,
    'merchant_processing_fee'::text,
    'refund'::text,
    'tasker_payout'::text
  ]));

CREATE OR REPLACE FUNCTION public.validate_payment_amount()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_agreed_amount NUMERIC(12, 2);
    v_agreement_currency TEXT;
    v_agreement_status TEXT;
    v_assignment_status TEXT;
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.customer_processing_fee_kobo <> 0
           OR NEW.merchant_processing_fee_kobo <> 0
           OR NEW.total_amount_kobo <>
              NEW.task_amount_kobo + NEW.platform_fee_kobo THEN
            RAISE EXCEPTION
                'New payments must start without finalized processing fees';
        END IF;

    ELSIF TG_OP = 'UPDATE' THEN
        IF ROW(
            NEW.assignment_id,
            NEW.customer_id,
            NEW.tasker_id,
            NEW.provider,
            NEW.provider_reference,
            NEW.currency,
            NEW.task_amount_kobo,
            NEW.platform_fee_kobo,
            NEW.attempt_number
        ) IS DISTINCT FROM ROW(
            OLD.assignment_id,
            OLD.customer_id,
            OLD.tasker_id,
            OLD.provider,
            OLD.provider_reference,
            OLD.currency,
            OLD.task_amount_kobo,
            OLD.platform_fee_kobo,
            OLD.attempt_number
        ) THEN
            RAISE EXCEPTION
                'Payment identity and agreed amounts cannot be modified';
        END IF;

        IF NEW.customer_processing_fee_kobo
               IS DISTINCT FROM OLD.customer_processing_fee_kobo
           OR NEW.merchant_processing_fee_kobo
               IS DISTINCT FROM OLD.merchant_processing_fee_kobo
           OR NEW.total_amount_kobo
               IS DISTINCT FROM OLD.total_amount_kobo THEN

            IF OLD.status NOT IN ('initiated', 'pending')
               OR NEW.status <> 'successful'
               OR NEW.verified_at IS NULL
               OR NEW.provider_transaction_id IS NULL THEN
                RAISE EXCEPTION
                    'Processing fees can only be finalized with verified payment success';
            END IF;

            IF OLD.customer_processing_fee_kobo <> 0
               OR OLD.merchant_processing_fee_kobo <> 0
               OR OLD.total_amount_kobo <>
                  OLD.task_amount_kobo + OLD.platform_fee_kobo THEN
                RAISE EXCEPTION
                    'Payment processing fees have already been finalized';
            END IF;

            IF NEW.customer_processing_fee_kobo < 0
               OR NEW.merchant_processing_fee_kobo < 0
               OR NEW.total_amount_kobo <>
                  NEW.task_amount_kobo
                  + NEW.platform_fee_kobo
                  + NEW.customer_processing_fee_kobo THEN
                RAISE EXCEPTION
                    'Invalid finalized payment amounts';
            END IF;
        END IF;
    END IF;

    SELECT
        pa.amount,
        pa.currency,
        pa.status,
        ta.status
    INTO
        v_agreed_amount,
        v_agreement_currency,
        v_agreement_status,
        v_assignment_status
    FROM public.task_assignments AS ta
    JOIN public.price_agreements AS pa
      ON pa.id = ta.price_agreement_id
    WHERE ta.id = NEW.assignment_id
      AND ta.customer_id = NEW.customer_id
      AND ta.tasker_id = NEW.tasker_id
    FOR UPDATE OF ta;

    IF NOT FOUND THEN
        RAISE EXCEPTION
            'No matching price agreement exists for this assignment';
    END IF;

    IF v_agreement_status <> 'accepted' THEN
        RAISE EXCEPTION
            'The price agreement must be accepted before payment';
    END IF;

    IF TG_OP = 'INSERT' AND v_assignment_status <> 'assigned' THEN
        RAISE EXCEPTION
            'Payment can only be initiated for an assigned task';
    END IF;

    IF v_agreement_currency <> 'NGN' OR NEW.currency <> 'NGN' THEN
        RAISE EXCEPTION
            'Only NGN payments are supported';
    END IF;

    IF NEW.task_amount_kobo <> (v_agreed_amount * 100)::BIGINT THEN
        RAISE EXCEPTION
            'Payment amount does not match the accepted price agreement';
    END IF;

    RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.validate_ledger_entry()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
    v_payment public.payments%ROWTYPE;
    v_refund public.payment_refunds%ROWTYPE;
    v_payout public.tasker_payouts%ROWTYPE;
    v_assignment public.task_assignments%ROWTYPE;
BEGIN
    SELECT *
      INTO v_payment
      FROM public.payments
     WHERE id = NEW.payment_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Payment record does not exist.';
    END IF;

    IF NEW.currency <> v_payment.currency THEN
        RAISE EXCEPTION 'Ledger currency does not match payment currency.';
    END IF;

    IF NEW.entry_type = 'payment_collected' THEN
        IF v_payment.status NOT IN ('successful', 'partially_refunded', 'refunded')
           OR NEW.amount_kobo <> v_payment.total_amount_kobo THEN
            RAISE EXCEPTION 'Invalid payment collection ledger entry.';
        END IF;
    END IF;

    IF NEW.entry_type = 'platform_fee' THEN
        IF v_payment.status NOT IN ('successful', 'partially_refunded', 'refunded')
           OR NEW.amount_kobo <> v_payment.platform_fee_kobo
           OR v_payment.platform_fee_kobo <= 0 THEN
            RAISE EXCEPTION 'Invalid platform fee ledger entry.';
        END IF;
    END IF;

    IF NEW.entry_type = 'processing_fee' THEN
        IF v_payment.status NOT IN ('successful', 'partially_refunded', 'refunded')
           OR NEW.amount_kobo <> v_payment.customer_processing_fee_kobo
           OR v_payment.customer_processing_fee_kobo <= 0 THEN
            RAISE EXCEPTION 'Invalid customer processing fee ledger entry.';
        END IF;
    END IF;

    IF NEW.entry_type = 'merchant_processing_fee' THEN
        IF v_payment.status NOT IN ('successful', 'partially_refunded', 'refunded')
           OR NEW.amount_kobo <> v_payment.merchant_processing_fee_kobo
           OR v_payment.merchant_processing_fee_kobo <= 0 THEN
            RAISE EXCEPTION 'Invalid merchant processing fee ledger entry.';
        END IF;
    END IF;

    IF NEW.entry_type = 'refund' THEN
        SELECT *
          INTO v_refund
          FROM public.payment_refunds
         WHERE id = NEW.refund_id
           AND payment_id = NEW.payment_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Refund record does not match this payment.';
        END IF;

        IF v_refund.status <> 'successful'
           OR v_refund.amount_kobo <> NEW.amount_kobo
           OR v_refund.currency <> NEW.currency THEN
            RAISE EXCEPTION 'Refund ledger entry does not match successful refund.';
        END IF;
    END IF;

    IF NEW.entry_type = 'tasker_payout' THEN
        SELECT *
          INTO v_payout
          FROM public.tasker_payouts
         WHERE id = NEW.payout_id
           AND payment_id = NEW.payment_id;

        IF NOT FOUND
           OR v_payout.status <> 'simulated'
           OR v_payout.amount_kobo <> NEW.amount_kobo
           OR v_payout.currency <> NEW.currency THEN
            RAISE EXCEPTION 'Tasker payout ledger entry does not match a simulated payout.';
        END IF;

        SELECT *
          INTO v_assignment
          FROM public.task_assignments
         WHERE id = v_payout.assignment_id
           AND tasker_id = v_payout.tasker_id;

        IF NOT FOUND OR v_assignment.status <> 'completed' THEN
            RAISE EXCEPTION 'Tasker payout requires a completed assignment.';
        END IF;

        IF v_payment.status <> 'successful'
           OR v_payout.amount_kobo <> v_payment.task_amount_kobo THEN
            RAISE EXCEPTION 'Tasker payout requires a fully successful, unreversed payment.';
        END IF;

        IF EXISTS (
            SELECT 1
              FROM public.refund_requests AS rr
             WHERE rr.payment_id = NEW.payment_id
               AND rr.status IN ('pending', 'approved', 'completed')
        ) OR EXISTS (
            SELECT 1
              FROM public.payment_refunds AS pr
             WHERE pr.payment_id = NEW.payment_id
               AND pr.status IN ('pending', 'successful')
        ) THEN
            RAISE EXCEPTION 'Tasker payout is blocked while a refund is pending, approved, or completed.';
        END IF;
    END IF;

    RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.post_payment_to_ledger(p_payment_id uuid)
RETURNS integer
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
    v_payment public.payments%ROWTYPE;
    v_entries_created INTEGER := 0;
    v_rows INTEGER := 0;
BEGIN
    SELECT *
      INTO v_payment
      FROM public.payments
     WHERE id = p_payment_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Payment record does not exist.';
    END IF;

    IF v_payment.status <> 'successful'
       OR v_payment.verified_at IS NULL
       OR v_payment.provider_transaction_id IS NULL THEN
        RAISE EXCEPTION
            'Only successfully verified payments can be posted to the ledger.';
    END IF;

    INSERT INTO public.payment_ledger_entries (
        payment_id, entry_type, amount_kobo, currency,
        idempotency_key, description, metadata
    )
    VALUES (
        v_payment.id,
        'payment_collected',
        v_payment.total_amount_kobo,
        v_payment.currency,
        'payment:' || v_payment.id::TEXT || ':collected',
        'Verified customer payment collected by merchant',
        jsonb_build_object(
            'provider', v_payment.provider,
            'reference', v_payment.provider_reference,
            'transaction_id', v_payment.provider_transaction_id
        )
    )
    ON CONFLICT (idempotency_key) DO NOTHING;

    GET DIAGNOSTICS v_rows = ROW_COUNT;
    v_entries_created := v_entries_created + v_rows;

    IF v_payment.platform_fee_kobo > 0 THEN
        INSERT INTO public.payment_ledger_entries (
            payment_id, entry_type, amount_kobo, currency,
            idempotency_key, description, metadata
        )
        VALUES (
            v_payment.id,
            'platform_fee',
            v_payment.platform_fee_kobo,
            v_payment.currency,
            'payment:' || v_payment.id::TEXT || ':platform_fee',
            'Erranders platform commission',
            jsonb_build_object('provider_reference', v_payment.provider_reference)
        )
        ON CONFLICT (idempotency_key) DO NOTHING;

        GET DIAGNOSTICS v_rows = ROW_COUNT;
        v_entries_created := v_entries_created + v_rows;
    END IF;

    IF v_payment.customer_processing_fee_kobo > 0 THEN
        INSERT INTO public.payment_ledger_entries (
            payment_id, entry_type, amount_kobo, currency,
            idempotency_key, description, metadata
        )
        VALUES (
            v_payment.id,
            'processing_fee',
            v_payment.customer_processing_fee_kobo,
            v_payment.currency,
            'payment:' || v_payment.id::TEXT || ':customer_processing_fee',
            'Payment processing fee charged to customer',
            jsonb_build_object('provider_reference', v_payment.provider_reference)
        )
        ON CONFLICT (idempotency_key) DO NOTHING;

        GET DIAGNOSTICS v_rows = ROW_COUNT;
        v_entries_created := v_entries_created + v_rows;
    END IF;

    IF v_payment.merchant_processing_fee_kobo > 0 THEN
        INSERT INTO public.payment_ledger_entries (
            payment_id, entry_type, amount_kobo, currency,
            idempotency_key, description, metadata
        )
        VALUES (
            v_payment.id,
            'merchant_processing_fee',
            v_payment.merchant_processing_fee_kobo,
            v_payment.currency,
            'payment:' || v_payment.id::TEXT || ':merchant_processing_fee',
            'Paystack processing fee absorbed by Erranders',
            jsonb_build_object('provider_reference', v_payment.provider_reference)
        )
        ON CONFLICT (idempotency_key) DO NOTHING;

        GET DIAGNOSTICS v_rows = ROW_COUNT;
        v_entries_created := v_entries_created + v_rows;
    END IF;

    RETURN v_entries_created;
END;
$function$;
;
