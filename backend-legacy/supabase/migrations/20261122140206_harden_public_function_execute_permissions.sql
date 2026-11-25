-- Restrict application RPCs and authorization helpers to signed-in users.
revoke all on function public.accept_errand_price(uuid) from public, anon;
grant execute on function public.accept_errand_price(uuid) to authenticated, service_role;

revoke all on function public.generate_matching_invitations(uuid, integer) from public, anon;
grant execute on function public.generate_matching_invitations(uuid, integer) to authenticated, service_role;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

revoke all on function public.is_approved_tasker() from public, anon;
grant execute on function public.is_approved_tasker() to authenticated, service_role;

revoke all on function public.is_verified_student() from public, anon;
grant execute on function public.is_verified_student() to authenticated, service_role;

revoke all on function public.propose_errand_price(uuid, uuid, numeric) from public, anon;
grant execute on function public.propose_errand_price(uuid, uuid, numeric) to authenticated, service_role;

revoke all on function public.raise_task_dispute(uuid, text, text) from public, anon;
grant execute on function public.raise_task_dispute(uuid, text, text) to authenticated, service_role;

revoke all on function public.respond_to_matching_invitation(uuid, text) from public, anon;
grant execute on function public.respond_to_matching_invitation(uuid, text) to authenticated, service_role;

-- Trigger functions are invoked by PostgreSQL triggers, not through client RPC calls.
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.rls_auto_enable() from public, anon, authenticated;
revoke all on function public.protect_errand_fields() from public, anon, authenticated;
revoke all on function public.set_updated_at() from public, anon, authenticated;;
