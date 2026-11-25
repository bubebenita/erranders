
-- Internal release helper. It is deliberately not executable through the Data API.
CREATE OR REPLACE FUNCTION public._release_cancelled_assignment_if_safe(
    p_assignment_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_assignment public.task_assignments%ROWTYPE;
    v_errand_status text;
    v_is_service_booking boolean;
BEGIN
    IF p_assignment_id IS NULL THEN
        RAISE EXCEPTION 'Assignment ID is required';
    END IF;

    SELECT *
      INTO v_assignment
      FROM public.task_assignments
     WHERE id = p_assignment_id
     FOR UPDATE;

    IF NOT FOUND OR v_assignment.status <> 'cancelled' THEN
        RETURN false;
    END IF;

    SELECT status
      INTO v_errand_status
      FROM public.errands
     WHERE id = v_assignment.errand_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Errand associated with the assignment was not found';
    END IF;

    -- A timer expiring is not enough. The provider-backed payment status must
    -- already be terminal: failed/cancelled, or fully refunded.
    IF EXISTS (
        SELECT 1
          FROM public.payments p
         WHERE p.assignment_id = p_assignment_id
           AND p.status NOT IN ('failed', 'cancelled', 'refunded')
    ) THEN
        RETURN false;
    END IF;

    SELECT EXISTS (
        SELECT 1
          FROM public.service_requests sr
         WHERE sr.assignment_id = p_assignment_id
    )
    INTO v_is_service_booking;

    IF v_is_service_booking THEN
        -- A tasker-advertised service booking is not a public errand.
        -- Its request remains cancelled; never expose its synthetic errand
        -- to the general errand marketplace.
        IF NOT EXISTS (
            SELECT 1
              FROM public.service_requests sr
             WHERE sr.assignment_id = p_assignment_id
               AND sr.status = 'cancelled'
        ) THEN
            RETURN false;
        END IF;

        IF v_errand_status IN ('assigned', 'cancelled') THEN
            UPDATE public.errands
               SET status = 'cancelled'
             WHERE id = v_assignment.errand_id
               AND status IS DISTINCT FROM 'cancelled';
        END IF;
    ELSE
        IF v_errand_status = 'assigned' THEN
            UPDATE public.errands
               SET status = 'open'
             WHERE id = v_assignment.errand_id;
        ELSIF v_errand_status <> 'open' THEN
            RETURN false;
        END IF;
    END IF;

    UPDATE public.price_agreements
       SET status = 'superseded'
     WHERE errand_id = v_assignment.errand_id
       AND customer_id = v_assignment.customer_id
       AND status = 'pending';

    UPDATE public.matching_invitations
       SET status = 'withdrawn',
           responded_at = now()
     WHERE errand_id = v_assignment.errand_id
       AND status = 'pending';

    RETURN true;
END;
$function$;

REVOKE ALL ON FUNCTION public._release_cancelled_assignment_if_safe(uuid)
FROM PUBLIC, anon, authenticated, service_role;

-- Public RPC for the trusted Edge Function after it has independently
-- reconciled the payment with Paystack.
CREATE OR REPLACE FUNCTION public.release_cancelled_assignment_after_payment_resolution(
    p_assignment_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_jwt_role text;
BEGIN
    v_jwt_role := coalesce(
        nullif(current_setting('request.jwt.claim.role', true), ''),
        nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'
    );

    IF v_jwt_role IS DISTINCT FROM 'service_role' THEN
        RAISE EXCEPTION 'Service role access required';
    END IF;

    RETURN public._release_cancelled_assignment_if_safe(p_assignment_id);
END;
$function$;

REVOKE ALL ON FUNCTION public.release_cancelled_assignment_after_payment_resolution(uuid)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_cancelled_assignment_after_payment_resolution(uuid)
TO service_role;

-- Cancellation no longer reopens a normal errand while a payment is unresolved
-- or collected. Service bookings are cancelled as bookings, not re-listed.
CREATE OR REPLACE FUNCTION public.cancel_task_assignment(
    p_assignment_id uuid,
    p_cancellation_reason text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_assignment public.task_assignments%ROWTYPE;
    v_errand_status text;
    v_is_service_booking boolean;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF p_cancellation_reason IS NULL
       OR length(trim(p_cancellation_reason)) < 3
       OR length(trim(p_cancellation_reason)) > 500 THEN
        RAISE EXCEPTION 'Cancellation reason must be between 3 and 500 characters';
    END IF;

    SELECT *
      INTO v_assignment
      FROM public.task_assignments
     WHERE id = p_assignment_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Assignment not found';
    END IF;

    IF auth.uid() <> v_assignment.customer_id
       AND auth.uid() <> v_assignment.tasker_id THEN
        RAISE EXCEPTION 'You are not part of this assignment';
    END IF;

    IF v_assignment.status <> 'assigned' THEN
        RAISE EXCEPTION 'Only assigned tasks that have not started can be cancelled';
    END IF;

    SELECT status
      INTO v_errand_status
      FROM public.errands
     WHERE id = v_assignment.errand_id
     FOR UPDATE;

    IF NOT FOUND OR v_errand_status <> 'assigned' THEN
        RAISE EXCEPTION 'The errand is not available for cancellation';
    END IF;

    SELECT EXISTS (
        SELECT 1
          FROM public.service_requests sr
         WHERE sr.assignment_id = p_assignment_id
           AND sr.status = 'accepted'
    )
    INTO v_is_service_booking;

    UPDATE public.task_assignments
       SET status = 'cancelled',
           cancelled_at = now(),
           cancelled_by = auth.uid(),
           cancellation_reason = trim(p_cancellation_reason)
     WHERE id = p_assignment_id;

    IF v_is_service_booking THEN
        UPDATE public.service_requests
           SET status = 'cancelled',
               responded_at = now()
         WHERE assignment_id = p_assignment_id
           AND status = 'accepted';

        UPDATE public.errands
           SET status = 'cancelled'
         WHERE id = v_assignment.errand_id;
    END IF;

    UPDATE public.price_agreements
       SET status = 'superseded'
     WHERE errand_id = v_assignment.errand_id
       AND customer_id = v_assignment.customer_id
       AND status = 'pending';

    UPDATE public.matching_invitations
       SET status = 'withdrawn',
           responded_at = now()
     WHERE errand_id = v_assignment.errand_id
       AND status = 'pending';

    INSERT INTO public.task_status_events (
        assignment_id, actor_id, from_status, to_status, note
    )
    VALUES (
        p_assignment_id,
        auth.uid(),
        'assigned',
        'cancelled',
        trim(p_cancellation_reason)
    );

    -- Immediate release is safe only if no payment exists or every attempt
    -- is already provider-confirmed terminal. Otherwise the assignment stays
    -- cancelled while the normal errand remains reserved.
    PERFORM public._release_cancelled_assignment_if_safe(p_assignment_id);
END;
$function$;

REVOKE ALL ON FUNCTION public.cancel_task_assignment(uuid, text)
FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.cancel_task_assignment(uuid, text)
TO authenticated, service_role;

-- Correct reservation accounting: an approved request already has a linked
-- pending payment_refunds row, so it must not be counted a second time.
CREATE OR REPLACE FUNCTION public.review_payment_refund_request(
    p_request_id uuid,
    p_decision text,
    p_approved_amount_kobo bigint DEFAULT NULL,
    p_admin_note text DEFAULT NULL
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
    v_refund_id uuid;
    v_reserved_amount bigint;
BEGIN
    IF auth.uid() IS NULL OR NOT public.is_admin() THEN
        RAISE EXCEPTION 'Administrator access required';
    END IF;

    IF p_decision IS NULL OR p_decision NOT IN ('approve', 'reject') THEN
        RAISE EXCEPTION 'Decision must be approve or reject';
    END IF;

    IF p_admin_note IS NOT NULL AND char_length(trim(p_admin_note)) > 1000 THEN
        RAISE EXCEPTION 'Admin note is too long';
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

    IF NOT FOUND OR v_request.status <> 'pending' THEN
        RAISE EXCEPTION 'Only pending refund requests can be reviewed';
    END IF;

    IF v_payment.status NOT IN ('successful', 'partially_refunded') THEN
        RAISE EXCEPTION 'Only collected, not-fully-refunded payments can be reviewed';
    END IF;

    IF p_decision = 'reject' THEN
        IF p_approved_amount_kobo IS NOT NULL THEN
            RAISE EXCEPTION 'A rejected request cannot have an approved amount';
        END IF;

        UPDATE public.refund_requests
           SET status = 'rejected',
               reviewed_by = auth.uid(),
               reviewed_at = now(),
               admin_note = nullif(trim(p_admin_note), ''),
               updated_at = now()
         WHERE id = p_request_id;

        RETURN p_request_id;
    END IF;

    IF p_approved_amount_kobo IS NULL
       OR p_approved_amount_kobo <= 0
       OR p_approved_amount_kobo > v_request.requested_amount_kobo THEN
        RAISE EXCEPTION 'Approved amount must be positive and cannot exceed the requested amount';
    END IF;

    SELECT
        coalesce((
            SELECT sum(pr.amount_kobo)
              FROM public.payment_refunds pr
             WHERE pr.payment_id = v_payment_id
               AND pr.status IN ('pending', 'successful')
        ), 0)
        +
        coalesce((
            SELECT sum(rr.approved_amount_kobo)
              FROM public.refund_requests rr
             WHERE rr.payment_id = v_payment_id
               AND rr.id <> p_request_id
               AND rr.status = 'approved'
               AND rr.payment_refund_id IS NULL
        ), 0)
      INTO v_reserved_amount;

    IF v_reserved_amount + p_approved_amount_kobo > v_payment.total_amount_kobo THEN
        RAISE EXCEPTION 'Approved refunds would exceed the remaining refundable payment amount';
    END IF;

    INSERT INTO public.payment_refunds (
        payment_id, amount_kobo, reason, status, initiated_by
    )
    VALUES (
        v_payment_id,
        p_approved_amount_kobo,
        'Approved customer refund request: ' || v_request.reason,
        'pending',
        auth.uid()
    )
    RETURNING id INTO v_refund_id;

    UPDATE public.refund_requests
       SET status = 'approved',
           approved_amount_kobo = p_approved_amount_kobo,
           reviewed_by = auth.uid(),
           reviewed_at = now(),
           admin_note = nullif(trim(p_admin_note), ''),
           payment_refund_id = v_refund_id,
           updated_at = now()
     WHERE id = p_request_id;

    RETURN p_request_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.review_payment_refund_request(uuid, text, bigint, text)
FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_payment_refund_request(uuid, text, bigint, text)
TO authenticated, service_role;

-- Release a normal errand only after the entire payment is provider-confirmed
-- refunded. A partial refund is not sufficient to make the task available.
CREATE OR REPLACE FUNCTION public.finalize_payment_refund(
    p_refund_id uuid,
    p_provider_refund_reference text
)
RETURNS text
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
    v_payment_id uuid;
    v_refund public.payment_refunds%ROWTYPE;
    v_payment public.payments%ROWTYPE;
    v_successful_refunds bigint;
    v_new_payment_status text;
BEGIN
    IF p_refund_id IS NULL THEN
        RAISE EXCEPTION 'Refund ID is required';
    END IF;

    IF p_provider_refund_reference IS NULL
       OR length(trim(p_provider_refund_reference)) = 0
       OR length(trim(p_provider_refund_reference)) > 200 THEN
        RAISE EXCEPTION 'A valid provider refund reference is required';
    END IF;

    SELECT payment_id
      INTO v_payment_id
      FROM public.payment_refunds
     WHERE id = p_refund_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Refund record not found';
    END IF;

    SELECT *
      INTO v_payment
      FROM public.payments
     WHERE id = v_payment_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Parent payment not found';
    END IF;

    SELECT *
      INTO v_refund
      FROM public.payment_refunds
     WHERE id = p_refund_id
       AND payment_id = v_payment_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Refund record not found';
    END IF;

    IF v_refund.status = 'successful' THEN
        IF v_refund.provider_refund_reference
           IS DISTINCT FROM trim(p_provider_refund_reference) THEN
            RAISE EXCEPTION 'Refund was already finalized with a different provider reference';
        END IF;
    ELSE
        IF v_refund.status <> 'pending' THEN
            RAISE EXCEPTION 'Only pending refunds can be finalized';
        END IF;

        IF v_payment.status NOT IN ('successful', 'partially_refunded') THEN
            RAISE EXCEPTION 'Parent payment is not refundable';
        END IF;

        UPDATE public.payment_refunds
           SET status = 'successful',
               provider_refund_reference = trim(p_provider_refund_reference),
               processed_at = now()
         WHERE id = p_refund_id
         RETURNING * INTO v_refund;
    END IF;

    SELECT coalesce(sum(amount_kobo), 0)
      INTO v_successful_refunds
      FROM public.payment_refunds
     WHERE payment_id = v_payment_id
       AND status = 'successful';

    IF v_successful_refunds > v_payment.total_amount_kobo THEN
        RAISE EXCEPTION 'Successful refunds exceed the original payment total';
    END IF;

    v_new_payment_status :=
        CASE
            WHEN v_successful_refunds = v_payment.total_amount_kobo
                THEN 'refunded'
            ELSE 'partially_refunded'
        END;

    IF v_payment.status <> v_new_payment_status THEN
        UPDATE public.payments
           SET status = v_new_payment_status
         WHERE id = v_payment_id;
    END IF;

    UPDATE public.refund_requests
       SET status = 'completed',
           updated_at = now()
     WHERE payment_refund_id = p_refund_id
       AND status = 'approved';

    INSERT INTO public.payment_ledger_entries (
        payment_id, entry_type, amount_kobo, currency,
        idempotency_key, refund_id, description, metadata
    )
    VALUES (
        v_payment_id,
        'refund',
        v_refund.amount_kobo,
        v_refund.currency,
        'refund:' || v_refund.id::text || ':successful',
        v_refund.id,
        'Provider-confirmed payment refund',
        jsonb_build_object(
            'provider', v_refund.provider,
            'provider_refund_reference', v_refund.provider_refund_reference
        )
    )
    ON CONFLICT (idempotency_key) DO NOTHING;

    IF v_new_payment_status = 'refunded' THEN
        PERFORM public.release_cancelled_assignment_after_payment_resolution(
            v_payment.assignment_id
        );
    END IF;

    RETURN v_new_payment_status;
END;
$function$;

REVOKE ALL ON FUNCTION public.finalize_payment_refund(uuid, text)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.finalize_payment_refund(uuid, text)
TO service_role;
;
