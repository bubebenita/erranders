-- Record an auditable acceptance of the Errandas Terms and Conditions.
-- The acceptance row is created only by the auth.users trigger after signup.
create table if not exists public.legal_acceptances (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  document_type text not null check (document_type in ('terms')),
  document_version text not null check (char_length(document_version) between 1 and 40),
  accepted_at timestamptz not null default now(),
  unique (user_id, document_type, document_version)
);

alter table public.legal_acceptances enable row level security;

drop policy if exists "Users can view their own legal acceptances" on public.legal_acceptances;
create policy "Users can view their own legal acceptances"
  on public.legal_acceptances
  for select
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

revoke insert, update, delete on public.legal_acceptances from anon, authenticated;
grant select on public.legal_acceptances to authenticated;

create or replace function public.record_terms_acceptance()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  accepted_version text;
begin
  accepted_version := new.raw_user_meta_data ->> 'accepted_terms_version';

  if accepted_version = '2026-12-03' then
    insert into public.legal_acceptances (
      user_id,
      document_type,
      document_version,
      accepted_at
    )
    values (
      new.id,
      'terms',
      accepted_version,
      now()
    )
    on conflict (user_id, document_type, document_version) do nothing;
  end if;

  return new;
end;
$$;

revoke all on function public.record_terms_acceptance() from public, anon, authenticated;

drop trigger if exists on_auth_user_terms_accepted on auth.users;
create trigger on_auth_user_terms_accepted
  after insert on auth.users
  for each row execute function public.record_terms_acceptance();
