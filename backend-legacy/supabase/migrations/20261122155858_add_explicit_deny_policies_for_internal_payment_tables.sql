
    CREATE POLICY "No client access to payment ledger"
    ON public.payment_ledger_entries
    FOR ALL
    TO anon, authenticated
    USING (false)
    WITH CHECK (false);

    CREATE POLICY "No client access to payment webhook events"
    ON public.payment_webhook_events
    FOR ALL
    TO anon, authenticated
    USING (false)
    WITH CHECK (false);
  ;
