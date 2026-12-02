-- F12: a co-teacher the owner removed must not be able to walk back in with the old code.
insert into auth.users (id, email) values
  ('11111111-0000-4000-8000-0000000000a1', 'owner@example.test'),
  ('11111111-0000-4000-8000-0000000000a2', 'co@example.test');
insert into public.teacher_profiles (user_id, display_name) values
  ('11111111-0000-4000-8000-0000000000a1', 'Owner'), ('11111111-0000-4000-8000-0000000000a2', 'Co');
create table public._c (class_id uuid, code text);
grant all on public._c to authenticated;
select set_config('request.jwt.claim.sub', '11111111-0000-4000-8000-0000000000a1', false);
set role authenticated;
insert into public._c (class_id) select (public.create_class('9B French')->>'class_id')::uuid;
update public._c set code = public.rotate_co_teacher_code(class_id)->>'co_teacher_code';
select set_config('request.jwt.claim.sub', '11111111-0000-4000-8000-0000000000a2', false);
select public.join_class_as_teacher((select code from public._c))->>'already_teacher' as co_teacher_joined_already_teacher;
select set_config('request.jwt.claim.sub', '11111111-0000-4000-8000-0000000000a1', false);
select public.remove_class_teacher((select class_id from public._c), '11111111-0000-4000-8000-0000000000a2')->>'ok' as owner_removed_co_teacher;
-- @@ expectation
select set_config('request.jwt.claim.sub', '11111111-0000-4000-8000-0000000000a2', false);
set role authenticated;
do $$ begin
  perform public.join_class_as_teacher((select code from public._c));
  perform public.teacher_class_roster((select class_id from public._c));
  raise exception 'F12: the removed co-teacher rejoined with the same code and can read the class again';
exception when insufficient_privilege or invalid_parameter_value then null;
end $$;
