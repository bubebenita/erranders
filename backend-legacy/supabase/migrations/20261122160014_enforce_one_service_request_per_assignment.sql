
    CREATE UNIQUE INDEX service_requests_assignment_id_unique
    ON public.service_requests (assignment_id)
    WHERE assignment_id IS NOT NULL;
  ;
