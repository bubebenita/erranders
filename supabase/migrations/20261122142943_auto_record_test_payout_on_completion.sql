
create or replace function public.record_test_payout_after_completion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.status = 'completed'
     and old.status is distinct from 'completed' then
    perform public.simulate_tasker_payout(new.id);
  end if;

  return new;
end;
$function$;

revoke all on function public.record_test_payout_after_completion() from public, anon, authenticated;

drop trigger if exists record_test_payout_on_assignment_completion
  on public.task_assignments;

create trigger record_test_payout_on_assignment_completion
after update of status on public.task_assignments
for each row
when (new.status = 'completed' and old.status is distinct from 'completed')
execute function public.record_test_payout_after_completion();
;
