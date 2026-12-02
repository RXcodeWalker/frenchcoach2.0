# Security review: access control (November 2026)

Scope: the Supabase database (RLS, grants, functions), the FastAPI backend (`backend/`), the Node scoring service (`server/`), and the client code that relies on them. Production project checked read-only: `French Coach` (`mlukwnhpazxbgaqyskjl`), 2026-11-13 and 2026-11-16.

**Nothing was changed.** No commits, pushes, migrations or writes to production; no account was logged into; `backend/main.py`'s uncommitted change was not touched. The only new files are this report and the proof tests beside it (untracked).

## How the findings were proven

- **Backend (F2, F4, F5, F6, F7, F11a):** 11 pytest tests in `security-review-2026-11-proofs/test_security_review_2026_11.py`. Each asserts the secure behaviour and **fails on today's code**, with every provider, quota and database call stubbed. Run from `backend/`:
  `.venv/Scripts/python.exe -m pytest -p tests.conftest -p no:cacheprovider <path to the file>` → `11 failed`.
- **Database (F1, F3, F9, F10, F11b, F12):** SQL tests in the same folder, run by `run_sql_proofs.mjs`. It applies all 91 backend migrations, in order, to an in-memory Postgres (PGlite) behind a small stand-in for Supabase's roles and `auth` schema, then runs each test as the `authenticated` or `anon` role. All 91 migrations applied cleanly; every expectation fails. This proves the migrations' behaviour; the production catalog facts quoted below show production is the same where it matters. To run: `npm install @electric-sql/pglite` in a scratch folder, then `node run_sql_proofs.mjs f1_profile_reinsert_test.sql ...`.
- **Independent review:** a fresh subagent, given only the claims, tried to disprove each one from the code. It confirmed 10, narrowed 5 (reflected below), refuted none, and found F12. A second fresh subagent looked for uncovered areas and found F13 and F14; I re-checked both in the code and the catalog.
- No request was sent to any deployed service, so anything that depends on a hosted setting is marked as such.

## 1. Summary: fix these first

1. **A signed-in user can delete their own `profiles` row and insert a new one with any values (F1).** The new row can say `consent_status = 'granted'`, carry `xp_baseline = 2,000,000,000` (top of the all-time leaderboard), and it comes with every AI usage limit reset, because usage grants are deleted with the old row. One gap defeats the consent gate, the leaderboard and every limit, including the ones Premium is sold to raise. The fix is one small migration.
2. **`/api/feedback` and `/api/feedback/stream` take audio with no consent check, and transcribe it before any quota check (F2).** A `pending` under-13 account's recording reaches Groq Whisper and Gemini.
3. **A child can grant their own guardian consent with two calls (F3).** The token is handed to the child's session and accepted back from it.
4. **Learn's 3-a-day limit is chosen by a field the client sends (F4).** Leave `marking` out and the answer is charged to the 20-a-day `feedback` row. This is the limit Premium raises.
5. **Paid AI providers are reachable with no account (F5, F6).** Seven routes call Gemini or Groq with no sign-in and no quota, and the guest allowance follows a header the caller sets.

## 2. Findings

### F1. Owner can delete and re-create their `profiles` row with arbitrary values (critical; proven; confidence high)

**Who and what.** Any signed-in user, on their own account. They get any `consent_status`, `xp_baseline`, `total_xp`, `current_level`, `streak_days`, `league_tier`; any `username` (skipping the format check, the reserved list and the 30-day limit); and all rows in `ai_usage_grants` gone, so the daily and weekly limits start again.

**Reproduce (user's own JWT plus the anon key).**

1. `POST /rest/v1/rpc/delete_my_account` with `{"p_subject_user_id": "<own id>"}`. The login stays valid.
2. `POST /rest/v1/profiles` with `{"id": "<own id>", "consent_status": "granted", "age_band": "under_13", "xp_baseline": 2000000000, "username": "admin"}`.

**Proof output** (`f1_profile_reinsert_test.sql`): status `pending` → after the two steps `{"consent_status":"granted","xp_baseline":2000000000,"username":"admin"}`; a fourth Learn answer refused before, a fifth granted after, on the same day.

**Evidence (production).** `profiles` ACL `authenticated=arDxtm` (table-level INSERT; column check true for all 34 columns). Insert policy is only `WITH CHECK (auth.uid() = id)`. No BEFORE INSERT trigger. `delete_my_account` deletes only the profile; `src/services/account/accountService.ts` documents that the `auth.users` row stays. `ai_usage_grants_user_id_fkey … REFERENCES profiles(id) ON DELETE CASCADE`. Repo agrees: `20260811090000_fix_missing_table_grants.sql:33`; later migrations revoke only UPDATE. Two things block it: a live subscription (the delete trigger) or a won duel (no cascade on `winner_user_id`).

**Fix.** Migration: `REVOKE INSERT ON public.profiles FROM authenticated;` and drop the insert policy (the `on_auth_user_created` trigger and the service role create rows). Then make deletion real: have the backend remove the `auth.users` row with the service role after the RPC, or point `ai_usage_grants` at `auth.users` so usage outlives a profile.

**Test.** `f1_profile_reinsert_test.sql` as a `supabase/tests/plain_pg` case.

### F2. Feedback routes send audio to providers with no consent check, before quota, with no size cap (high; proven; confidence high)

**Who and what.** A `pending` under-13 account posting multipart audio: the recording goes to Groq Whisper and Gemini. Any caller over their limit still gets a Whisper call per request, and the stream route returns the transcript before the quota refusal, so it is free transcription. The upload is read whole into memory.

**Evidence.** `backend/main.py:4033-4042` (read, then Whisper) before the charge at `:4125`; stream route `:4367`, `:4586`, charge at `:4664`. `require_speaking_consent` is called once in `main.py` (`:5125`, `/api/transcribe`). `/api/pronunciation` checks consent but also transcribes before charging (`routers/pronunciation.py:400` vs `:465`).

**Related, from the disproof pass:** a `pending` child who simply drops the `Authorization` header becomes a guest, and `lib/consent.py` does not gate guests, so `/api/transcribe` and `/api/pronunciation` accept the audio while guest access is on.

**Fix.** Call `require_speaking_consent` in both feedback routes when an audio part is present; read uploads in bounded chunks as `/api/transcribe` does; charge quota before the first provider call and release on failure. Guests and audio: either no audio for guests, or accept that the gate only binds signed-in sessions and say so.

**Tests.** `test_F2_*` (three tests).

### F3. A child can end their own consent gate (high; proven; confidence high)

**Reproduce.** `rpc('request_guardian_consent', {p_guardian_email})` returns `{token}`; `rpc('grant_guardian_consent', {p_token: token, p_relationship: 'parent'})` → `granted`. Or `rpc('correct_age_band', {p_band: '13_plus'})` → `13_plus_not_required`.

**Evidence.** Production `request_guardian_consent` returns the raw token to the caller; `grant_guardian_consent` is executable by `anon` and `authenticated` and checks only the hash. `docs/systems/child-safety-consent.md:44-55` records the `correct_age_band` path as a deliberate product decision; the self-grant is not acknowledged anywhere.

**Fix.** Mint and email the token on the server (service role) and never return it to the child; refuse `grant_guardian_consent` when `auth.uid()` is the child. Decide whether `correct_age_band` stays self-serve; if it does, CLAUDE.md should stop saying the gate is not client-controllable.

**Test.** `f3_self_consent_test.sql`.

### F4. Learn's daily limit is selected by the client (high; proven; confidence high)

**What.** 20 marked Learn answers a day instead of 3 (Premium's 30 costs money). Omit `marking`, or in examiner mode send `profile: "learn", attempt: 2`.

**Evidence.** `main.py:4124` (`learn = marking is not None`), `:3996-3999`, `:3479-3480`, `:3717`. Production: `learn_answer daily=3 premium=30`, `feedback daily=20`.

**Fix.** Decide "Learn answer" on the server: require a `surface` value and make the strict row the default; give the examiner retry its own small row.

**Tests.** `test_F4_*` (two tests).

### F5. Routes that call paid models with no sign-in and no quota (high; proven for three; confidence high)

`/api/drill`, `/api/grammar-lesson`, `/api/vocab-prep`, and the orphaned `/api/exam/respond`, `/finish`, `/evaluate` put caller text into Gemini or Groq prompts. `/api/exam/finish` also inserts with the service key, and two 503 bodies echo the raw provider error (`exam_controller.py:811`, `:908`). `/api/exam/start` is open but makes no model call. `/api/generate-scenario` has no auth in the code, but in a local run it answered 422 before reaching the model (the body parameter is not resolved), so it is not counted as proven and is worth a separate look. The only limiter is slowapi keyed on `request.client.host` (`main.py:67`), which behind Render's proxy may be one bucket for everyone.

**Evidence.** `main.py:4771`, `:5413`, `:5704`, `:5572`; `exam_controller.py:496`, `:533`, `:775`, `:864`, and its own comment at `:927-931` that these four are unreached. CLAUDE.md's "currently only `/api/generate-scenario`" is wrong.

**Fix.** Delete the four legacy exam routes. Put `verify_user_or_guest` and a quota row on the other three. Key slowapi on the verified user id.

**Tests.** `test_F5_*` (three tests).

### F6. The guest allowance follows `X-Forwarded-For` (medium; proven in code; known and accepted in CLAUDE.md)

Three requests with three header values were treated as three guests (`test_F6_*`). `lib/guest.py:67-71` takes the first hop. Whether Render overwrites the header was not tested against the live service. After 50,000 buckets every real guest is refused until restart. **Fix:** use the last hop added by the trusted proxy, or turn guests off.

### F7. `/api/consent/send-guardian-email` is an open mail relay with caller-written text (medium if SMTP is set in production; proven in code)

Any signed-in user, no rate limit, no check that the token exists. The test sent a message to `stranger@example.org` whose body ended with an attacker's sentence and link (`main.py:6085-6103`). **Fix:** require `^[0-9a-f]{64}$`, check the hash belongs to the caller's own pending consent row, rate-limit per account.

### F8. "Counts toward progress" and session marks are whatever the client says (medium; confidence high; not executed)

`sessions` is client-writable including `practice_only`, `exam_marks`, `score`, `assignment_id`; `get_parent_report`, `teacher_assignment_progress`, `teacher_class_sessions` and `teacher_student_sessions` read them. `exam_attempt_meta.counts_toward_progress` comes from `?mode=examSim&counts=1`, lowered only by fields inside the same client-built transcript (`server/examAttemptMeta.ts:43-57`). The same forged attempt wins duels and the daily challenge. This is a student misleading their own teacher or parent, not reaching another person's data. **Fix (design):** have the parent report and homework progress read `exam_attempt_meta` and `scoring_envelopes`; treat "counted" as unverifiable until scoring sees audio or a server-side transcription.

### F9. Client-submitted XP and gems (low; proven for gems; by design)

`mint_gems` applies its 450-a-day cap per `occurred_at` date, which the client sets up to 30 days back: the test minted 13,200 in one sitting. `submit_xp_event` accepts up to 3,000 XP per 24 hours from the client. Direct INSERT on `xp_events` is blocked. `profiles.achievements` is client-writable (the known accepted risk).

### F10. Guardian export and delete trust an unconfirmed email match (medium if email confirmation is off in production; proven in SQL)

A login whose `auth.users.email` equals the consent row's `guardian_email`, with `email_confirmed_at` NULL, exported the child's sessions including a transcript (`f10_f11_f9_test.sql`). Exploitable only if production lets an unconfirmed sign-up have a session; `backend/supabase/config.toml:226` has confirmations off locally, and I could not read the hosted setting. **Fix:** require `email_confirmed_at IS NOT NULL`, or use the consent token.

### F11. In-app account deletion and export are probably broken, and three unauthenticated SRS routes exist (medium/low)

- **(b) Proven in SQL:** `select public.export_my_data()` fails with `function public.export_my_data() is not unique`. The migrations add `(uuid DEFAULT NULL)` versions without dropping the zero-argument ones (`20260911110000_guardian_consent.sql:270`, `:317`); both exist in production; the app calls with no arguments (`accountService.ts:78`, `:134`). Not observed in production (no such call in the last 24 hours of logs). **Fix:** drop the zero-argument overloads. Check by calling `rpc('export_my_data')` from a throwaway account.
- **(a) Proven in code:** `/api/srs/card`, `/next`, `/review` take `user_id` from the caller with the service key and no auth (`test_F11_*` got another user's card). Inert today only because `srs_cards` does not exist in production. Delete them.

### F12. A removed co-teacher can rejoin with the same code (medium; proven; found by the disproof pass)

`remove_class_teacher` does not clear or rotate `classes.co_teacher_code`, and `join_class_as_teacher` accepts it from any teacher account. The removed teacher rejoined and read the roster (`f12_removed_co_teacher_test.sql`). **Fix:** rotate or clear the code inside `remove_class_teacher`.

Everything else in the teacher rule held (section 4).

### F13. The parent-view token and other URL tokens can reach Sentry (medium; confirmed in code; found by the gap pass)

`redactUrl` only matches `name=value` (`src/services/telemetry/sentryFilters.ts:112-116`); the parent token is a bare hash and is never removed from the address bar (`src/screens/ParentView.tsx:40`). `sentryBrowserOptions` has `beforeSend` but no `beforeSendTransaction` (`telemetryService.ts:744-752`), so the 10 % sampled page-load traces skip redaction, including `?token=` on `/guardian-consent` and `/unsubscribe`. Whether Sentry's server-side scrubbing catches them was not checked. PostHog is fine. **Fix:** strip the hash in `redactUrl`, add `beforeSendTransaction`, and `history.replaceState` the hash away after reading it.

### F14. A user-chosen push endpoint is fetched by the hourly job (low to medium; confirmed in code and catalog)

`push_subscriptions.endpoint` is free text with no CHECK in production; `scripts/scheduledJobs/sendNotifications.ts:132` posts to it with no timeout, one at a time, and the workflow has no `timeout-minutes`. A slow endpoint stalls everyone's nudges for that run. **Fix:** allow-list push-service hosts, pass a timeout, set `timeout-minutes`.

### F15. Smaller items (low)

- `get_parent_report` returns client-written free text per session (`feedback.best_moment`, `biggest_opportunity`, no length limit; `best_moment` quotes the learner's answer). The CLAUDE.md rule "never … free text the learner wrote" does not strictly hold.
- The weekly parent email goes to an unverified address with client-written text (username, 140 characters of `question_text`, focus label). HTML is escaped.
- `anon` and `authenticated` hold TRUNCATE, REFERENCES and TRIGGER on `profiles`, `sessions` and, by default privileges, every new table. Not reachable through PostgREST; revoke anyway.
- `consent_status = 'revoked'` (or any value other than `pending`) passes `require_speaking_consent`.
- Six owner-rights views; exposed columns look intended. Eleven functions without a pinned `search_path`; no client role can create objects, so no route to exploit.
- `preview_class`, `join_class`, `join_class_as_teacher`, `redeem_teacher_invite` have no attempt limit; class codes are 6 characters from 31.
- No `frame-ancestors` or CSP header in `vercel.json`.
- `teacher_class_roster` keeps listing former members with their current username.

## 3. Repo versus production

| Item | Repo | Production |
|---|---|---|
| `20261005100000_exam_pronunciation_evidence` | present | not applied (no table; older `export_my_data` body) |
| `20261006090000_azure_speech_probe_source` | present | not applied |
| `20261014090000_junior_transcribe_quota` | present | no `junior_transcribe` row, so the Junior Whisper fallback fails closed |
| `20261003113100_revoke_guardian_consent_by_token` | present | not in the history, but the function exists |
| `20261103140000_sessions_exam_fields` | present | not in the history, but the columns exist |
| `handle_new_user`, `on_auth_user_created`, `rls_auto_enable`, `profiles.full_name` | in no migration | exist in production |
| Application order | `premium_billing` before `quota_day_india` | applied the other way round; the deployed `consume_ai_quota` is still the correct final version |
| `20261113140000_user_feedback_service_role_grant` | present | applied |

Every other function body in production matches the migrations' final definition (compared by script).

## 4. Rules from CLAUDE.md that were checked and hold

- `total_xp` and `consent_status` are outside the UPDATE grant (INSERT is F1).
- Quota, XP-award, allowance, Premium, notification and league functions are `service_role` only.
- Admin is role AND the owner's email in `is_admin()`, `lib/auth.py` and `server/examAllowance.ts`; `user_metadata` is never read; the break-glass route needs two env values and cannot create an admin alone.
- JWT verification: project JWKS for asymmetric tokens, HS256 only with the shared secret, a token without `sub` refused; a present but bad token is 401, never a guest.
- Teacher access: every `teacher_*` function calls `_owned_class`, joins active members and filters on `joined_at`; rejoining resets the date; owner-only actions use `_class_owner`; table grants are SELECT only through `is_class_teacher()`; no teacher policy on `sessions`, `scoring_envelopes`, `session_transcripts`, `exam_feedback_reports`; `co_teacher_code` is outside the column grant; `sendTeacherDigest.ts` uses active members and post-join data only. Exception: F12.
- `teacher_marks` are written only by `save_teacher_mark`, never into the envelope.
- Parent links: only the sha256 stored; email tokens expire after 35 days; revoked links refused; a learner-revoked weekly link is not re-created.
- Billing: both webhooks verify the signature on the raw body and re-read the subscription; `/sync` accepts only the caller's own checkout or subscription; billing tables have no client write grant; the delete trigger refuses a live subscription. The disproof pass could not get Premium without paying.
- The Node scoring service scopes every read and write by the verified user id.
- `routers/admin.py`, `routers/content.py`, `routers/exam_pronunciation.py`: guarded as documented.
- Storage: one public bucket, no client write policy; nothing published to realtime; every `public` table has RLS on.
- Workflows use no `pull_request_target`; the browser bundle holds only the anon key and public ids; redirects use fixed or validated paths; the service worker does not cache learner requests.

## 5. Not checked, and what would check it

- **Hosted settings:** Supabase Auth (email confirmation, anonymous sign-in, captcha, leaked-password check, which the advisor reports as off), Render and Vercel env values (SMTP, `ADMIN_SETUP_ENABLED`, guest access, payment keys), Sentry's server-side scrubbing. Dashboard checks; they decide F7, F10 and F13's real-world weight.
- **Live behaviour:** nothing was sent to a deployed service. F6 (does Render overwrite the header?) and F11b need one request each from a throwaway account.
- **Live payments:** webhook replay needs a Stripe test-mode run.
- **slowapi's key in production:** the uvicorn start command is not in the repo.
- **Whether the main GitHub repo is public** (job logs would then be public).
- **Not read:** `backend/services/`, `lib/azure_budget.py`, `mintQueue.ts`, `teacherApi.ts`, most sync modules, the league and seed function bodies (service-only, bodies unread), dependency advisories, the uncommitted change in `backend/main.py`.
