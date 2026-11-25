
    REVOKE DELETE ON TABLE
      public.payments,
      public.payment_refunds,
      public.refund_requests,
      public.payment_webhook_events,
      public.task_assignments,
      public.service_requests,
      public.errands
    FROM service_role;

    -- Simulated payout records are created by the database-owned completion
    -- trigger/function, not by direct service-role table writes.
    REVOKE ALL ON TABLE public.tasker_payouts FROM service_role;
    GRANT SELECT ON TABLE public.tasker_payouts TO service_role;
  ;
