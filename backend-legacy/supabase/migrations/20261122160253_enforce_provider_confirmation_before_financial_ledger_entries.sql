
ALTER TABLE public.payments
    ADD CONSTRAINT payments_provider_transaction_id_format_check
    CHECK (
      provider_transaction_id IS NULL
      OR provider_transaction_id ~ '^[0-9]{1,100}$'
    ),
    ADD CONSTRAINT payments_success_requires_provider_verification_check
    CHECK (
      status NOT IN ('successful', 'partially_refunded', 'refunded')
      OR (
        verified_at IS NOT NULL
        AND provider_transaction_id IS NOT NULL
      )
    );

ALTER TABLE public.payment_refunds
    ADD CONSTRAINT payment_refunds_provider_reference_length_check
    CHECK (
      provider_refund_reference IS NULL
      OR char_length(provider_refund_reference) <= 200
    ),
    ADD CONSTRAINT payment_refunds_success_requires_provider_confirmation_check
    CHECK (
      status <> 'successful'
      OR (
        provider_refund_reference IS NOT NULL
        AND processed_at IS NOT NULL
      )
    ),
    ADD CONSTRAINT payment_refunds_failed_requires_failure_details_check
    CHECK (
      status <> 'failed'
      OR (
        provider_failure_reason IS NOT NULL
        AND failed_at IS NOT NULL
      )
    );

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
           OR v_payment.verified_at IS NULL
           OR v_payment.provider_transaction_id IS NULL
           OR NEW.amount_kobo <> v_payment.total_amount_kobo THEN
            RAISE EXCEPTION 'Invalid or unverified payment collection ledger entry.';
        END IF;
    END IF;

    IF NEW.entry_type = 'platform_fee' THEN
        IF v_payment.status NOT IN ('successful', 'partially_refunded', 'refunded')
           OR v_payment.verified_at IS NULL
           OR v_payment.provider_transaction_id IS NULL
           OR NEW.amount_kobo <> v_payment.platform_fee_kobo
           OR v_payment.platform_fee_kobo <= 0 THEN
            RAISE EXCEPTION 'Invalid platform fee ledger entry.';
        END IF;
    END IF;

    IF NEW.entry_type = 'processing_fee' THEN
        IF v_payment.status NOT IN ('successful', 'partially_refunded', 'refunded')
           OR v_payment.verified_at IS NULL
           OR v_payment.provider_transaction_id IS NULL
           OR NEW.amount_kobo <> v_payment.customer_processing_fee_kobo
           OR v_payment.customer_processing_fee_kobo <= 0 THEN
            RAISE EXCEPTION 'Invalid customer processing fee ledger entry.';
        END IF;
    END IF;

    IF NEW.entry_type = 'merchant_processing_fee' THEN
        IF v_payment.status NOT IN ('successful', 'partially_refunded', 'refunded')
           OR v_payment.verified_at IS NULL
           OR v_payment.provider_transaction_id IS NULL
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
           OR v_refund.provider_refund_reference IS NULL
           OR v_refund.processed_at IS NULL
           OR v_payment.status NOT IN ('partially_refunded', 'refunded')
           OR v_refund.amount_kobo <> NEW.amount_kobo
           OR v_refund.currency <> NEW.currency THEN
            RAISE EXCEPTION 'Refund ledger entry does not match provider-confirmed refund.';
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
           OR v_payment.verified_at IS NULL
           OR v_payment.provider_transaction_id IS NULL
           OR v_payout.amount_kobo <> v_payment.task_amount_kobo THEN
            RAISE EXCEPTION 'Tasker payout requires a fully successful, verified payment.';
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
;
