-- Cover foreign keys flagged by the Supabase performance advisor.
CREATE INDEX IF NOT EXISTS payment_refunds_initiated_by_idx
    ON public.payment_refunds (initiated_by);

CREATE INDEX IF NOT EXISTS payments_assignment_parties_idx
    ON public.payments (assignment_id, customer_id, tasker_id);

CREATE INDEX IF NOT EXISTS price_agreements_proposed_by_idx
    ON public.price_agreements (proposed_by);

CREATE INDEX IF NOT EXISTS service_requests_assignment_id_idx
    ON public.service_requests (assignment_id);

CREATE INDEX IF NOT EXISTS service_requests_category_id_idx
    ON public.service_requests (category_id);

CREATE INDEX IF NOT EXISTS service_requests_errand_id_idx
    ON public.service_requests (errand_id);

CREATE INDEX IF NOT EXISTS service_requests_location_id_idx
    ON public.service_requests (location_id);

CREATE INDEX IF NOT EXISTS service_requests_price_agreement_id_idx
    ON public.service_requests (price_agreement_id);

CREATE INDEX IF NOT EXISTS student_verifications_reviewed_by_idx
    ON public.student_verifications (reviewed_by);

CREATE INDEX IF NOT EXISTS task_assignments_price_agreement_identity_idx
    ON public.task_assignments (price_agreement_id, errand_id, customer_id, tasker_id);

CREATE INDEX IF NOT EXISTS task_assignments_cancelled_by_idx
    ON public.task_assignments (cancelled_by);

CREATE INDEX IF NOT EXISTS task_disputes_opened_by_idx
    ON public.task_disputes (opened_by);

CREATE INDEX IF NOT EXISTS task_disputes_reviewed_by_idx
    ON public.task_disputes (reviewed_by);

CREATE INDEX IF NOT EXISTS task_status_events_actor_id_idx
    ON public.task_status_events (actor_id);

CREATE INDEX IF NOT EXISTS tasker_applications_reviewed_by_idx
    ON public.tasker_applications (reviewed_by);

CREATE INDEX IF NOT EXISTS tasker_coverage_areas_location_id_idx
    ON public.tasker_coverage_areas (location_id);

CREATE INDEX IF NOT EXISTS tasker_services_category_id_idx
    ON public.tasker_services (category_id);

-- The unique index now also covers lookups by assignment_id.
DROP INDEX IF EXISTS public.idx_task_disputes_assignment;
;
