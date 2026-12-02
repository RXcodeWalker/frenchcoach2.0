-- F3: a pending under-13 account must not be able to end its own consent gate.
insert into auth.users (id, email) values ('bbbbbbbb-0000-4000-8000-000000000002', 'kid2@example.test');
create table public._t (token text);
grant all on public._t to authenticated, anon;
select set_config('request.jwt.claim.sub', 'bbbbbbbb-0000-4000-8000-000000000002', false);
set role authenticated;
select public.set_age_band('under_13')->>'consent_status' as start_status;
insert into public._t select public.request_guardian_consent('nobody@example.test')->>'token';
select length(token) as token_returned_to_the_child_length from public._t;
-- @@ expectation 1: the child's own session cannot use the token
select set_config('request.jwt.claim.sub', 'bbbbbbbb-0000-4000-8000-000000000002', false);
set role authenticated;
do $$ begin
  perform public.grant_guardian_consent((select token from public._t), 'parent');
  raise exception 'F3: the child granted their own guardian consent (consent_status is now %)',
    (select consent_status from public.profiles where id = 'bbbbbbbb-0000-4000-8000-000000000002');
exception when insufficient_privilege or invalid_parameter_value then null;
end $$;
-- @@ expectation 2: one call does not remove the gate
insert into auth.users (id, email) values ('bbbbbbbb-0000-4000-8000-000000000003', 'kid3@example.test');
select set_config('request.jwt.claim.sub', 'bbbbbbbb-0000-4000-8000-000000000003', false);
set role authenticated;
select public.set_age_band('under_13')->>'consent_status' as start_status;
do $$ begin
  perform public.correct_age_band('13_plus');
  raise exception 'F3: correct_age_band took a pending under-13 account straight to %',
    (select consent_status from public.profiles where id = 'bbbbbbbb-0000-4000-8000-000000000003');
exception when insufficient_privilege or invalid_parameter_value then null;
end $$;
