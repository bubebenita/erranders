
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

    IF v_payment.status NOT IN ('successful', 'partially_refunded') THEN
        RAISE EXCEPTION 'Only collected, not-fully-refunded payments can be approved for refund';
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
;
