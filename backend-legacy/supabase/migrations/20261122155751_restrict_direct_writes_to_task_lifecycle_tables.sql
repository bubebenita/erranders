
-- Sensitive lifecycle tables are writable only through validated RPC functions.
REVOKE ALL ON TABLE public.task_assignments FROM anon, authenticated;
GRANT SELECT ON TABLE public.task_assignments TO authenticated;

REVOKE ALL ON TABLE public.service_requests FROM anon, authenticated;
GRANT SELECT ON TABLE public.service_requests TO authenticated;

-- Customers still create errands and edit their own editable details under RLS.
-- They do not need DELETE, and anonymous users should have no access.
REVOKE ALL ON TABLE public.errands FROM anon;
REVOKE DELETE ON TABLE public.errands FROM authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.errands TO authenticated;
;
