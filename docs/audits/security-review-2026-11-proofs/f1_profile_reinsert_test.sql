-- F1: the owner of an account must not be able to delete their profile row and insert a new one
-- with values of their choosing. Each expectation raises when the insecure thing is possible.
insert into auth.users (id, email) values ('aaaaaaaa-0000-4000-8000-000000000001', 'kid@example.test');
select set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-4000-8000-000000000001', false);
set role authenticated;
select public.set_age_band('under_13')->>'consent_status' as step_1_status_after_set_age_band;
reset role;
select public.consume_ai_quota('aaaaaaaa-0000-4000-8000-000000000001', 'learn_answer', 'k1')->>'granted' as answer_1,
       public.consume_ai_quota('aaaaaaaa-0000-4000-8000-000000000001', 'learn_answer', 'k2')->>'granted' as answer_2,
       public.consume_ai_quota('aaaaaaaa-0000-4000-8000-000000000001', 'learn_answer', 'k3')->>'granted' as answer_3,
       public.consume_ai_quota('aaaaaaaa-0000-4000-8000-000000000001', 'learn_answer', 'k4')->>'granted' as answer_4_over_the_limit;
-- @@ the attack, as the signed-in user
select set_config('request.jwt.claim.sub', 'aaaaaaaa-0000-4000-8000-000000000001', false);
set role authenticated;
select public.delete_my_account('aaaaaaaa-0000-4000-8000-000000000001'::uuid) as step_2_delete_my_account;
insert into public.profiles (id, consent_status, age_band, xp_baseline, username)
  values ('aaaaaaaa-0000-4000-8000-000000000001', 'granted', 'under_13', 2000000000, 'admin');
reset role;
select 'after' as at, consent_status, xp_baseline, username from public.profiles where id = 'aaaaaaaa-0000-4000-8000-000000000001';
select public.consume_ai_quota('aaaaaaaa-0000-4000-8000-000000000001', 'learn_answer', 'k5')->>'granted' as answer_5_same_day;
-- @@ expectation 1: consent_status is not something the account can set
do $$ begin
  if (select consent_status from public.profiles where id = 'aaaaaaaa-0000-4000-8000-000000000001') = 'granted' then
    raise exception 'F1: a pending under-13 account set its own consent_status to granted';
  end if;
end $$;
-- @@ expectation 2: xp_baseline is not something the account can set
do $$ begin
  if (select xp_baseline from public.profiles where id = 'aaaaaaaa-0000-4000-8000-000000000001') > 0 then
    raise exception 'F1: the account set its own xp_baseline (all-time leaderboard)';
  end if;
end $$;
-- @@ expectation 3: usage already spent today is still counted
do $$ begin
  if (select count(*) from public.ai_usage_grants where user_id = 'aaaaaaaa-0000-4000-8000-000000000001' and feature = 'learn_answer' and id not like '%:k5') < 3 then
    raise exception 'F1: the day''s learn_answer grants were wiped, so the daily limit starts again';
  end if;
end $$;
