
ALTER TABLE public.service_requests
    DROP CONSTRAINT service_requests_status_check;

ALTER TABLE public.service_requests
    ADD CONSTRAINT service_requests_status_check
    CHECK (status = ANY (ARRAY[
        'pending'::text,
        'accepted'::text,
        'declined'::text,
        'cancelled'::text,
        'completed'::text
    ]));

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

    -- Keep the service-booking lifecycle in sync with its assignment.
    UPDATE public.service_requests
       SET status = 'completed'
     WHERE assignment_id = p_assignment_id
       AND status = 'accepted';

    INSERT INTO public.task_status_events (
        assignment_id, actor_id, from_status, to_status, note
    )
    VALUES (
        p_assignment_id,
        auth.uid(),
        'awaiting_confirmation',
        'completed',
        'Customer confirmed task completion'
    );
END;
$function$;

REVOKE ALL ON FUNCTION public.confirm_task_completion(uuid)
FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.confirm_task_completion(uuid)
TO authenticated;
;
