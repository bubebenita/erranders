
CREATE OR REPLACE FUNCTION public.start_task(p_assignment_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_assignment public.task_assignments%ROWTYPE;
    v_errand_status text;
    v_payment_id uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    SELECT *
      INTO v_assignment
      FROM public.task_assignments
     WHERE id = p_assignment_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Assignment not found';
    END IF;

    IF v_assignment.tasker_id <> auth.uid() THEN
        RAISE EXCEPTION 'Only the assigned tasker can start this task';
    END IF;

    -- Make repeated start requests safe for mobile retries/double taps.
    IF v_assignment.status = 'in_progress' THEN
        RETURN;
    END IF;

    IF v_assignment.status <> 'assigned' THEN
        RAISE EXCEPTION 'Only assigned tasks can be started';
    END IF;

    SELECT e.status
      INTO v_errand_status
      FROM public.errands e
     WHERE e.id = v_assignment.errand_id
     FOR UPDATE;

    IF NOT FOUND OR v_errand_status <> 'assigned' THEN
        RAISE EXCEPTION 'The errand is not in an assigned state';
    END IF;

    -- A task cannot begin until a Paystack payment is verified and posted.
    SELECT p.id
      INTO v_payment_id
      FROM public.payments p
     WHERE p.assignment_id = p_assignment_id
       AND p.status = 'successful'
       AND p.verified_at IS NOT NULL
       AND p.provider_transaction_id IS NOT NULL
     ORDER BY p.created_at DESC
     LIMIT 1
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Verified customer payment is required before starting this task';
    END IF;

    IF NOT EXISTS (
        SELECT 1
          FROM public.payment_ledger_entries le
         WHERE le.payment_id = v_payment_id
           AND le.entry_type = 'payment_collected'
    ) THEN
        RAISE EXCEPTION 'Verified payment has not been posted to the ledger';
    END IF;

    IF EXISTS (
        SELECT 1
          FROM public.refund_requests rr
         WHERE rr.payment_id = v_payment_id
           AND rr.status IN ('pending', 'approved', 'completed')
    ) OR EXISTS (
        SELECT 1
          FROM public.payment_refunds pr
         WHERE pr.payment_id = v_payment_id
           AND pr.status IN ('pending', 'successful')
    ) THEN
        RAISE EXCEPTION 'Task cannot start while a refund is pending or completed';
    END IF;

    UPDATE public.task_assignments
       SET status = 'in_progress',
           started_at = now()
     WHERE id = p_assignment_id;

    UPDATE public.errands
       SET status = 'in_progress'
     WHERE id = v_assignment.errand_id;

    INSERT INTO public.task_status_events (
        assignment_id, actor_id, from_status, to_status, note
    )
    VALUES (
        p_assignment_id, auth.uid(), 'assigned', 'in_progress',
        'Task started after verified payment'
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.start_task(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.start_task(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.request_task_completion(
    p_assignment_id uuid,
    p_completion_notes text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_assignment public.task_assignments%ROWTYPE;
    v_payment_id uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF p_completion_notes IS NOT NULL
       AND char_length(p_completion_notes) > 2000 THEN
        RAISE EXCEPTION 'Completion notes are too long';
    END IF;

    SELECT *
      INTO v_assignment
      FROM public.task_assignments
     WHERE id = p_assignment_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Assignment not found';
    END IF;

    IF v_assignment.tasker_id <> auth.uid() THEN
        RAISE EXCEPTION 'Only the assigned tasker can submit completion';
    END IF;

    IF v_assignment.status <> 'in_progress' THEN
        RAISE EXCEPTION 'Task must be in progress before completion can be submitted';
    END IF;

    SELECT p.id
      INTO v_payment_id
      FROM public.payments p
     WHERE p.assignment_id = p_assignment_id
       AND p.status = 'successful'
       AND p.verified_at IS NOT NULL
       AND p.provider_transaction_id IS NOT NULL
     ORDER BY p.created_at DESC
     LIMIT 1
     FOR UPDATE;

    IF NOT FOUND OR NOT EXISTS (
        SELECT 1
          FROM public.payment_ledger_entries le
         WHERE le.payment_id = v_payment_id
           AND le.entry_type = 'payment_collected'
    ) THEN
        RAISE EXCEPTION 'A verified, ledger-posted customer payment is required';
    END IF;

    UPDATE public.task_assignments
       SET status = 'awaiting_confirmation',
           completion_submitted_at = now(),
           completion_notes = NULLIF(trim(p_completion_notes), '')
     WHERE id = p_assignment_id;

    UPDATE public.errands
       SET status = 'awaiting_confirmation'
     WHERE id = v_assignment.errand_id;

    INSERT INTO public.task_status_events (
        assignment_id, actor_id, from_status, to_status, note
    )
    VALUES (
        p_assignment_id, auth.uid(), 'in_progress', 'awaiting_confirmation',
        NULLIF(trim(p_completion_notes), '')
    );
END;
$function$;

CREATE OR REPLACE FUNCTION public.confirm_task_completion(p_assignment_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_assignment public.task_assignments%ROWTYPE;
    v_payment_id uuid;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    SELECT *
      INTO v_assignment
      FROM public.task_assignments
     WHERE id = p_assignment_id
     FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Assignment not found';
    END IF;

    IF v_assignment.customer_id <> auth.uid() THEN
        RAISE EXCEPTION 'Only the customer can confirm completion';
    END IF;

    IF v_assignment.status <> 'awaiting_confirmation' THEN
        RAISE EXCEPTION 'Task is not awaiting customer confirmation';
    END IF;

    SELECT p.id
      INTO v_payment_id
      FROM public.payments p
     WHERE p.assignment_id = p_assignment_id
       AND p.status = 'successful'
       AND p.verified_at IS NOT NULL
       AND p.provider_transaction_id IS NOT NULL
     ORDER BY p.created_at DESC
     LIMIT 1
     FOR UPDATE;

    IF NOT FOUND OR NOT EXISTS (
        SELECT 1
          FROM public.payment_ledger_entries le
         WHERE le.payment_id = v_payment_id
           AND le.entry_type = 'payment_collected'
    ) THEN
        RAISE EXCEPTION 'A verified, ledger-posted customer payment is required';
    END IF;

    UPDATE public.task_assignments
       SET status = 'completed',
           customer_confirmed_at = now(),
           completed_at = now()
     WHERE id = p_assignment_id;

    UPDATE public.errands
       SET status = 'completed'
     WHERE id = v_assignment.errand_id;

    INSERT INTO public.task_status_events (
        assignment_id, actor_id, from_status, to_status, note
    )
    VALUES (
        p_assignment_id, auth.uid(), 'awaiting_confirmation', 'completed',
        'Customer confirmed task completion'
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.request_task_completion(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.request_task_completion(uuid, text) TO authenticated;

REVOKE ALL ON FUNCTION public.confirm_task_completion(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.confirm_task_completion(uuid) TO authenticated;
;
