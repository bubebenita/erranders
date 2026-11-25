
create table public.refund_requests (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete restrict,
  assignment_id uuid not null references public.task_assignments(id) on delete restrict,
  customer_id uuid not null references auth.users(id) on delete restrict,
  requested_amount_kobo bigint not null check (requested_amount_kobo > 0),
  reason text not null check (
    char_length(trim(reason)) between 3 and 1000
  ),
  task_status_at_request text not null check (
    task_status_at_request in ('cancelled', 'disputed')
  ),
  status text not null default 'pending' check (
    status in ('pending', 'approved', 'rejected', 'cancelled', 'completed')
  ),
  approved_amount_kobo bigint,
  reviewed_by uuid references auth.users(id) on delete restrict,
  reviewed_at timestamptz,
  admin_note text,
  payment_refund_id uuid unique references public.payment_refunds(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint refund_requests_approved_amount_check check (
    (status in ('approved', 'completed') and approved_amount_kobo is not null and approved_amount_kobo > 0)
    or
    (status not in ('approved', 'completed') and approved_amount_kobo is null)
  )
);

create unique index refund_requests_one_open_per_payment
  on public.refund_requests(payment_id)
  where status in ('pending', 'approved');

create index refund_requests_customer_created_idx
  on public.refund_requests(customer_id, created_at desc);

create index refund_requests_assignment_idx
  on public.refund_requests(assignment_id);

alter table public.refund_requests enable row level security;

revoke all on table public.refund_requests from anon, authenticated;
grant select on table public.refund_requests to authenticated;
grant all on table public.refund_requests to service_role;

create policy "Refund request parties and admins can view requests"
  on public.refund_requests
  for select
  to authenticated
  using (
    customer_id = (select auth.uid())
    or exists (
      select 1
      from public.payments p
      where p.id = refund_requests.payment_id
        and p.tasker_id = (select auth.uid())
    )
    or (select public.is_admin())
  );

create or replace function public.request_payment_refund(
  p_assignment_id uuid,
  p_requested_amount_kobo bigint,
  p_reason text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_assignment public.task_assignments%rowtype;
  v_payment public.payments%rowtype;
  v_request_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  if p_requested_amount_kobo is null or p_requested_amount_kobo <= 0 then
    raise exception 'Requested refund amount must be greater than zero';
  end if;

  if p_reason is null or char_length(trim(p_reason)) not between 3 and 1000 then
    raise exception 'Refund reason must be between 3 and 1000 characters';
  end if;

  select *
    into v_assignment
    from public.task_assignments
   where id = p_assignment_id
   for update;

  if not found then
    raise exception 'Task assignment not found';
  end if;

  if v_assignment.customer_id <> auth.uid() then
    raise exception 'Only the customer can request a refund';
  end if;

  if v_assignment.status not in ('cancelled', 'disputed') then
    raise exception 'A refund request requires a cancelled or disputed task';
  end if;

  select *
    into v_payment
    from public.payments
   where assignment_id = p_assignment_id
     and status in ('successful', 'partially_refunded')
   order by created_at desc
   limit 1
   for update;

  if not found then
    raise exception 'No successful payment exists for this task';
  end if;

  if p_requested_amount_kobo > v_payment.total_amount_kobo then
    raise exception 'Requested refund cannot exceed the payment total';
  end if;

  insert into public.refund_requests (
    payment_id,
    assignment_id,
    customer_id,
    requested_amount_kobo,
    reason,
    task_status_at_request
  )
  values (
    v_payment.id,
    v_assignment.id,
    v_assignment.customer_id,
    p_requested_amount_kobo,
    trim(p_reason),
    v_assignment.status
  )
  returning id into v_request_id;

  return v_request_id;
end;
$function$;

revoke all on function public.request_payment_refund(uuid, bigint, text) from public, anon;
grant execute on function public.request_payment_refund(uuid, bigint, text) to authenticated;

create or replace function public.review_payment_refund_request(
  p_request_id uuid,
  p_decision text,
  p_approved_amount_kobo bigint default null,
  p_admin_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_payment_id uuid;
  v_request public.refund_requests%rowtype;
  v_payment public.payments%rowtype;
  v_refund_id uuid;
  v_reserved_amount bigint;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Administrator access required';
  end if;

  if p_decision not in ('approve', 'reject') then
    raise exception 'Decision must be approve or reject';
  end if;

  if p_admin_note is not null and char_length(trim(p_admin_note)) > 1000 then
    raise exception 'Admin note is too long';
  end if;

  select payment_id
    into v_payment_id
    from public.refund_requests
   where id = p_request_id;

  if not found then
    raise exception 'Refund request not found';
  end if;

  select *
    into v_payment
    from public.payments
   where id = v_payment_id
   for update;

  if not found then
    raise exception 'Payment record not found';
  end if;

  select *
    into v_request
    from public.refund_requests
   where id = p_request_id
     and payment_id = v_payment_id
   for update;

  if not found or v_request.status <> 'pending' then
    raise exception 'Only pending refund requests can be reviewed';
  end if;

  if p_decision = 'reject' then
    if p_approved_amount_kobo is not null then
      raise exception 'A rejected request cannot have an approved amount';
    end if;

    update public.refund_requests
       set status = 'rejected',
           reviewed_by = auth.uid(),
           reviewed_at = now(),
           admin_note = nullif(trim(p_admin_note), ''),
           updated_at = now()
     where id = p_request_id;

    return p_request_id;
  end if;

  if p_approved_amount_kobo is null
     or p_approved_amount_kobo <= 0
     or p_approved_amount_kobo > v_request.requested_amount_kobo then
    raise exception 'Approved amount must be positive and cannot exceed the requested amount';
  end if;

  select
    coalesce((
      select sum(pr.amount_kobo)
      from public.payment_refunds pr
      where pr.payment_id = v_payment_id
        and pr.status in ('pending', 'successful')
    ), 0)
    +
    coalesce((
      select sum(rr.approved_amount_kobo)
      from public.refund_requests rr
      where rr.payment_id = v_payment_id
        and rr.id <> p_request_id
        and rr.status = 'approved'
    ), 0)
    into v_reserved_amount;

  if v_reserved_amount + p_approved_amount_kobo > v_payment.total_amount_kobo then
    raise exception 'Approved refunds would exceed the remaining refundable payment amount';
  end if;

  insert into public.payment_refunds (
    payment_id,
    amount_kobo,
    reason,
    status,
    initiated_by
  )
  values (
    v_payment_id,
    p_approved_amount_kobo,
    'Approved customer refund request: ' || v_request.reason,
    'pending',
    auth.uid()
  )
  returning id into v_refund_id;

  update public.refund_requests
     set status = 'approved',
         approved_amount_kobo = p_approved_amount_kobo,
         reviewed_by = auth.uid(),
         reviewed_at = now(),
         admin_note = nullif(trim(p_admin_note), ''),
         payment_refund_id = v_refund_id,
         updated_at = now()
   where id = p_request_id;

  return p_request_id;
end;
$function$;

revoke all on function public.review_payment_refund_request(uuid, text, bigint, text) from public, anon;
grant execute on function public.review_payment_refund_request(uuid, text, bigint, text) to authenticated;
;
