
alter table public.payments
  add constraint payments_payment_assignment_tasker_key
  unique (id, assignment_id, tasker_id);

create table public.tasker_payouts (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null unique,
  assignment_id uuid not null unique,
  tasker_id uuid not null references auth.users(id) on delete restrict,
  amount_kobo bigint not null check (amount_kobo > 0),
  currency text not null default 'NGN' check (currency = 'NGN'),
  provider text not null default 'simulation' check (provider = 'simulation'),
  status text not null default 'simulated' check (status = 'simulated'),
  simulated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint tasker_payouts_payment_assignment_tasker_fk
    foreign key (payment_id, assignment_id, tasker_id)
    references public.payments(id, assignment_id, tasker_id)
    on delete restrict
);

create index tasker_payouts_tasker_created_idx
  on public.tasker_payouts(tasker_id, created_at desc);

alter table public.tasker_payouts enable row level security;

revoke all on table public.tasker_payouts from anon, authenticated;
grant select on table public.tasker_payouts to authenticated;
grant select, insert on table public.tasker_payouts to service_role;

create policy "Task parties and admins can view simulated payouts"
  on public.tasker_payouts
  for select
  to authenticated
  using (
    tasker_id = (select auth.uid())
    or exists (
      select 1
      from public.task_assignments a
      where a.id = tasker_payouts.assignment_id
        and a.customer_id = (select auth.uid())
    )
    or (select public.is_admin())
  );

alter table public.payment_ledger_entries
  add column payout_id uuid,
  add constraint payment_ledger_entries_payout_id_fkey
    foreign key (payout_id) references public.tasker_payouts(id) on delete restrict,
  add constraint payment_ledger_payout_reference_check
    check (
      (entry_type = 'tasker_payout' and payout_id is not null)
      or
      (entry_type <> 'tasker_payout' and payout_id is null)
    );

create or replace function public.validate_ledger_entry()
returns trigger
language plpgsql
set search_path = ''
as $function$
declare
    v_payment public.payments%rowtype;
    v_refund public.payment_refunds%rowtype;
    v_payout public.tasker_payouts%rowtype;
    v_assignment public.task_assignments%rowtype;
begin
    select *
      into v_payment
      from public.payments
     where id = new.payment_id
     for update;

    if not found then
        raise exception 'Payment record does not exist.';
    end if;

    if new.currency <> v_payment.currency then
        raise exception 'Ledger currency does not match payment currency.';
    end if;

    if new.entry_type = 'payment_collected' then
        if v_payment.status not in ('successful', 'partially_refunded', 'refunded')
           or new.amount_kobo <> v_payment.task_amount_kobo + v_payment.platform_fee_kobo then
            raise exception 'Invalid payment collection ledger entry.';
        end if;
    end if;

    if new.entry_type = 'platform_fee' then
        if v_payment.status not in ('successful', 'partially_refunded', 'refunded')
           or new.amount_kobo <> v_payment.platform_fee_kobo
           or v_payment.platform_fee_kobo <= 0 then
            raise exception 'Invalid platform fee ledger entry.';
        end if;
    end if;

    if new.entry_type = 'processing_fee' then
        if v_payment.status not in ('successful', 'partially_refunded', 'refunded')
           or new.amount_kobo <> v_payment.customer_processing_fee_kobo
           or v_payment.customer_processing_fee_kobo <= 0 then
            raise exception 'Invalid processing fee ledger entry.';
        end if;
    end if;

    if new.entry_type = 'refund' then
        select *
          into v_refund
          from public.payment_refunds
         where id = new.refund_id
           and payment_id = new.payment_id;

        if not found then
            raise exception 'Refund record does not match this payment.';
        end if;

        if v_refund.status <> 'successful'
           or v_refund.amount_kobo <> new.amount_kobo
           or v_refund.currency <> new.currency then
            raise exception 'Refund ledger entry does not match successful refund.';
        end if;
    end if;

    if new.entry_type = 'tasker_payout' then
        select *
          into v_payout
          from public.tasker_payouts
         where id = new.payout_id
           and payment_id = new.payment_id;

        if not found
           or v_payout.status <> 'simulated'
           or v_payout.amount_kobo <> new.amount_kobo
           or v_payout.currency <> new.currency then
            raise exception 'Tasker payout ledger entry does not match a simulated payout.';
        end if;

        select *
          into v_assignment
          from public.task_assignments
         where id = v_payout.assignment_id
           and tasker_id = v_payout.tasker_id;

        if not found or v_assignment.status <> 'completed' then
            raise exception 'Tasker payout requires a completed assignment.';
        end if;

        if v_payment.status <> 'successful'
           or v_payout.amount_kobo <> v_payment.task_amount_kobo then
            raise exception 'Tasker payout requires a fully successful, unreversed payment.';
        end if;

        if exists (
            select 1
              from public.refund_requests rr
             where rr.payment_id = new.payment_id
               and rr.status in ('pending', 'approved', 'completed')
        ) or exists (
            select 1
              from public.payment_refunds pr
             where pr.payment_id = new.payment_id
               and pr.status in ('pending', 'successful')
        ) then
            raise exception 'Tasker payout is blocked while a refund is pending, approved, or completed.';
        end if;
    end if;

    return new;
end;
$function$;

create or replace function public.simulate_tasker_payout(
  p_assignment_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
    v_assignment public.task_assignments%rowtype;
    v_payment public.payments%rowtype;
    v_payout_id uuid;
begin
    select *
      into v_assignment
      from public.task_assignments
     where id = p_assignment_id
     for update;

    if not found then
        raise exception 'Task assignment not found.';
    end if;

    if v_assignment.status <> 'completed' then
        raise exception 'Tasker payout can only be simulated after customer-confirmed completion.';
    end if;

    select *
      into v_payment
      from public.payments
     where assignment_id = p_assignment_id
       and status = 'successful'
     order by created_at desc
     limit 1
     for update;

    if not found then
        raise exception 'A successful payment is required before payout.';
    end if;

    if not exists (
        select 1
          from public.payment_ledger_entries le
         where le.payment_id = v_payment.id
           and le.entry_type = 'payment_collected'
    ) then
        raise exception 'Payment collection has not been posted to the ledger.';
    end if;

    if exists (
        select 1
          from public.refund_requests rr
         where rr.payment_id = v_payment.id
           and rr.status in ('pending', 'approved', 'completed')
    ) or exists (
        select 1
          from public.payment_refunds pr
         where pr.payment_id = v_payment.id
           and pr.status in ('pending', 'successful')
    ) then
        raise exception 'Payout is blocked while a refund is pending, approved, or completed.';
    end if;

    insert into public.tasker_payouts (
        payment_id,
        assignment_id,
        tasker_id,
        amount_kobo
    )
    values (
        v_payment.id,
        v_assignment.id,
        v_assignment.tasker_id,
        v_payment.task_amount_kobo
    )
    on conflict (payment_id) do nothing
    returning id into v_payout_id;

    if v_payout_id is null then
        select id
          into v_payout_id
          from public.tasker_payouts
         where payment_id = v_payment.id;

        if not found then
            raise exception 'Could not create or retrieve simulated payout.';
        end if;
    end if;

    insert into public.payment_ledger_entries (
        payment_id,
        entry_type,
        amount_kobo,
        currency,
        idempotency_key,
        payout_id,
        description,
        metadata
    )
    values (
        v_payment.id,
        'tasker_payout',
        v_payment.task_amount_kobo,
        v_payment.currency,
        'tasker-payout:' || v_payout_id::text || ':simulated',
        v_payout_id,
        'Simulated tasker payout after confirmed task completion (test mode)',
        jsonb_build_object('mode', 'test', 'payout_id', v_payout_id)
    )
    on conflict (idempotency_key) do nothing;

    return v_payout_id;
end;
$function$;

revoke all on function public.simulate_tasker_payout(uuid) from public, anon, authenticated;
grant execute on function public.simulate_tasker_payout(uuid) to service_role;
;
