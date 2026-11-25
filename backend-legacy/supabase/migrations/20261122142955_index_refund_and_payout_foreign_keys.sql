
create index if not exists payment_ledger_entries_payout_id_idx
  on public.payment_ledger_entries(payout_id)
  where payout_id is not null;

create index if not exists refund_requests_reviewed_by_idx
  on public.refund_requests(reviewed_by)
  where reviewed_by is not null;

create index if not exists tasker_payouts_payment_assignment_tasker_idx
  on public.tasker_payouts(payment_id, assignment_id, tasker_id);
;
