-- F10: holding an UNCONFIRMED login with the guardian's address must not open the child's data.
insert into auth.users (id, email) values ('cccccccc-0000-4000-8000-000000000004', 'child@example.test');
create table public._g (token text);
grant all on public._g to authenticated, anon;
select set_config('request.jwt.claim.sub', 'cccccccc-0000-4000-8000-000000000004', false);
set role authenticated;
select public.set_age_band('under_13')->>'consent_status' as child_status;
insert into public._g select public.request_guardian_consent('mum@example.test')->>'token';
reset role;
select set_config('request.jwt.claim.sub', '', false);
set role anon;
select public.grant_guardian_consent((select token from public._g), 'mother')->>'ok' as guardian_confirmed;
reset role;
insert into public.sessions (id, user_id, mode, transcript) values ('s-child-1', 'cccccccc-0000-4000-8000-000000000004', 'practice', 'Je m''appelle Lea et j''habite a Lyon.');
insert into auth.users (id, email, email_confirmed_at) values ('dddddddd-0000-4000-8000-000000000005', 'mum@example.test', null);
-- @@ F10 expectation
select set_config('request.jwt.claim.sub', 'dddddddd-0000-4000-8000-000000000005', false);
set role authenticated;
do $$ declare v jsonb; begin
  v := public.export_my_data('cccccccc-0000-4000-8000-000000000004'::uuid);
  raise exception 'F10: an unconfirmed login exported the child''s data, including the transcript: %', v->'sessions'->0->>'transcript';
exception when insufficient_privilege then null;
end $$;
-- @@ F11: which overloads exist
select proname, pg_get_function_identity_arguments(oid) as args from pg_proc
 where pronamespace = 'public'::regnamespace and proname in ('delete_my_account', 'export_my_data') order by 1, 2;
-- @@ F11 expectation: the app's call with no arguments resolves
insert into auth.users (id, email) values ('eeeeeeee-0000-4000-8000-000000000006', 'e@example.test');
select set_config('request.jwt.claim.sub', 'eeeeeeee-0000-4000-8000-000000000006', false);
set role authenticated;
select (public.export_my_data() ? 'profile') as export_with_no_arguments_works;
-- @@ F9: the 450-a-day gem cap follows the date the client supplies
insert into auth.users (id, email) values ('ffffffff-0000-4000-8000-000000000007', 'f@example.test');
select set_config('request.jwt.claim.sub', 'ffffffff-0000-4000-8000-000000000007', false);
set role authenticated;
do $$ declare d int; i int; begin
  for d in 0..29 loop
    for i in 1..22 loop
      perform public.mint_gems('k-' || d || '-' || i, 20, now() - make_interval(days => d) - interval '1 minute');
    end loop;
  end loop;
end $$;
reset role;
select sum(delta) as gems_minted_in_one_sitting from public.gem_events where user_id = 'ffffffff-0000-4000-8000-000000000007';
-- @@ F9 expectation
do $$ begin
  if (select sum(delta) from public.gem_events where user_id = 'ffffffff-0000-4000-8000-000000000007') > 450 then
    raise exception 'F9: more than one day''s cap was minted at once';
  end if;
end $$;
