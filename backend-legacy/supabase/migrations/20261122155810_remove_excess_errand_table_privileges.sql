
    REVOKE ALL ON TABLE public.errands FROM authenticated;
    GRANT SELECT, INSERT, UPDATE ON TABLE public.errands TO authenticated;
  ;
