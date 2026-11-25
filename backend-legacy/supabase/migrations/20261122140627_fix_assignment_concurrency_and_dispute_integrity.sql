-- Prevent more than one dispute record for an assignment.
CREATE UNIQUE INDEX IF NOT EXISTS task_disputes_one_per_assignment
ON public.task_disputes (assignment_id);

-- Keep matching workload calculations consistent with assignment acceptance.
CREATE OR REPLACE FUNCTION public.generate_matching_invitations(
    p_errand_id uuid,
    p_batch_size integer DEFAULT 5
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_customer_id uuid;
    v_category_id uuid;
    v_location_id uuid;
    v_invitation_count integer;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    IF p_batch_size IS NULL OR p_batch_size < 1 OR p_batch_size > 20 THEN
        RAISE EXCEPTION 'Batch size must be between 1 and 20';
    END IF;

    SELECT customer_id, category_id, location_id
    INTO v_customer_id, v_category_id, v_location_id
    FROM public.errands
    WHERE id = p_errand_id
      AND status = 'open'
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Errand is unavailable';
    END IF;

    IF v_customer_id <> auth.uid() THEN
        RAISE EXCEPTION 'You cannot match another customer errand';
    END IF;

    IF NOT public.is_verified_student() THEN
        RAISE EXCEPTION 'Verified student account required';
    END IF;

    WITH eligible_taskers AS (
        SELECT
            ta.user_id,
            COUNT(DISTINCT completed.id) AS completed_jobs,
            COUNT(DISTINCT active.id) AS active_jobs
        FROM public.tasker_applications ta
        JOIN public.tasker_availability availability
          ON availability.tasker_id = ta.user_id
         AND availability.is_available = TRUE
        JOIN public.tasker_coverage_areas coverage
          ON coverage.tasker_id = ta.user_id
         AND coverage.location_id = v_location_id
        JOIN public.tasker_services services
          ON services.tasker_id = ta.user_id
         AND services.category_id = v_category_id
         AND services.is_active = TRUE
        LEFT JOIN public.task_assignments active
          ON active.tasker_id = ta.user_id
         AND active.status IN (
             'assigned',
             'in_progress',
             'awaiting_confirmation',
             'disputed'
         )
        LEFT JOIN public.task_assignments completed
          ON completed.tasker_id = ta.user_id
         AND completed.status = 'completed'
        WHERE ta.status = 'approved'
          AND ta.user_id <> v_customer_id
          AND NOT EXISTS (
              SELECT 1
              FROM public.errand_applications ea
              WHERE ea.errand_id = p_errand_id
                AND ea.tasker_id = ta.user_id
          )
          AND NOT EXISTS (
              SELECT 1
              FROM public.matching_invitations mi
              WHERE mi.errand_id = p_errand_id
                AND mi.tasker_id = ta.user_id
          )
        GROUP BY ta.user_id, availability.max_active_tasks
        HAVING COUNT(DISTINCT active.id) < availability.max_active_tasks
    ),
    selected_taskers AS (
        SELECT user_id
        FROM eligible_taskers
        ORDER BY active_jobs ASC, completed_jobs DESC
        LIMIT p_batch_size
    )
    INSERT INTO public.matching_invitations (
        errand_id, tasker_id, status, expires_at
    )
    SELECT
        p_errand_id, user_id, 'pending', NOW() + INTERVAL '15 minutes'
    FROM selected_taskers
    ON CONFLICT (errand_id, tasker_id) DO NOTHING;

    GET DIAGNOSTICS v_invitation_count = ROW_COUNT;
    RETURN v_invitation_count;
END;
$function$;

-- Serialize final assignment acceptance against every other assignment
-- path for the same tasker by locking their availability row first.
-- Lock order is errand -> price agreement -> tasker availability.
CREATE OR REPLACE FUNCTION public.accept_errand_price(p_agreement_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_user_id uuid;
    v_errand_id uuid;
    v_errand_customer_id uuid;
    v_agreement public.price_agreements%ROWTYPE;
    v_availability public.tasker_availability%ROWTYPE;
    v_active_tasks integer;
    v_assignment_id uuid;
BEGIN
    v_user_id := auth.uid();

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    -- Read the errand key, then acquire locks in a consistent order.
    SELECT errand_id
    INTO v_errand_id
    FROM public.price_agreements
    WHERE id = p_agreement_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Price agreement not found';
    END IF;

    SELECT customer_id
    INTO v_errand_customer_id
    FROM public.errands
    WHERE id = v_errand_id
      AND status = 'open'
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Errand is no longer available';
    END IF;

    SELECT *
    INTO v_agreement
    FROM public.price_agreements
    WHERE id = p_agreement_id
      AND errand_id = v_errand_id
    FOR UPDATE;

    IF NOT FOUND OR v_agreement.status <> 'pending' THEN
        RAISE EXCEPTION 'This agreement is no longer pending';
    END IF;

    IF v_agreement.customer_id <> v_errand_customer_id THEN
        RAISE EXCEPTION 'Price agreement does not match the errand customer';
    END IF;

    IF v_user_id NOT IN (v_agreement.customer_id, v_agreement.tasker_id) THEN
        RAISE EXCEPTION 'You are not a party to this agreement';
    END IF;

    IF v_user_id = v_agreement.customer_id THEN
        IF v_agreement.customer_accepted_at IS NOT NULL THEN
            RAISE EXCEPTION 'You have already accepted this agreement';
        END IF;

        UPDATE public.price_agreements
        SET customer_accepted_at = NOW()
        WHERE id = p_agreement_id;

        v_agreement.customer_accepted_at := NOW();
    ELSE
        IF v_agreement.tasker_accepted_at IS NOT NULL THEN
            RAISE EXCEPTION 'You have already accepted this agreement';
        END IF;

        UPDATE public.price_agreements
        SET tasker_accepted_at = NOW()
        WHERE id = p_agreement_id;

        v_agreement.tasker_accepted_at := NOW();
    END IF;

    IF v_agreement.customer_accepted_at IS NOT NULL
       AND v_agreement.tasker_accepted_at IS NOT NULL THEN

        IF NOT EXISTS (
            SELECT 1
            FROM public.tasker_applications
            WHERE user_id = v_agreement.tasker_id
              AND status = 'approved'
        ) THEN
            RAISE EXCEPTION 'Tasker approval is no longer valid';
        END IF;

        SELECT *
        INTO v_availability
        FROM public.tasker_availability
        WHERE tasker_id = v_agreement.tasker_id
        FOR UPDATE;

        IF NOT FOUND OR NOT v_availability.is_available THEN
            RAISE EXCEPTION 'Tasker is currently unavailable';
        END IF;

        SELECT COUNT(*)
        INTO v_active_tasks
        FROM public.task_assignments
        WHERE tasker_id = v_agreement.tasker_id
          AND status IN (
              'assigned',
              'in_progress',
              'awaiting_confirmation',
              'disputed'
          );

        IF v_active_tasks >= v_availability.max_active_tasks THEN
            RAISE EXCEPTION 'Tasker has reached their active task limit';
        END IF;

        UPDATE public.price_agreements
        SET status = 'accepted'
        WHERE id = p_agreement_id;

        INSERT INTO public.task_assignments (
            errand_id,
            customer_id,
            tasker_id,
            price_agreement_id,
            status
        )
        VALUES (
            v_agreement.errand_id,
            v_agreement.customer_id,
            v_agreement.tasker_id,
            p_agreement_id,
            'assigned'
        )
        RETURNING id INTO v_assignment_id;

        UPDATE public.errands
        SET status = 'assigned'
        WHERE id = v_agreement.errand_id;

        RETURN v_assignment_id;
    END IF;

    RETURN NULL;
END;
$function$;

-- Preserve the existing restricted execution grants after function replacement.
REVOKE ALL ON FUNCTION public.accept_errand_price(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accept_errand_price(uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.generate_matching_invitations(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.generate_matching_invitations(uuid, integer) TO authenticated, service_role;
;
