# Topology

The three runtime surfaces, how they deploy, and the environment variables that wire them
together. This is the map to read before touching anything cross-surface.

## The three surfaces

1. **`src/`** — the React (Vite) frontend. Static build, deployed to Vercel.
2. **`server/`** — a Node web service that hosts the Cambridge scoring API. It imports
   `scoreAttempt` from `scripts/scoring/scoreAttempt.ts` directly (`batchScore.ts`'s CLI is the
   only other caller). Its entry point, `server/index.ts`, documents its own 8-step request
   handler in a header docblock — read that, don't restate it here. It also hosts
   `POST`/`GET /feedback` (Phase 3 Batch A, `server/feedbackRoute.ts`): the post-marking exam
   report, a separate model call that reads the already-persisted envelope and writes only the
   `exam_feedback_reports` table (service key only) — it cannot change a mark (ADR 0009). Deployed
   by `render.yaml` as the `french-scoring` service.
3. **`backend/`** — a **separate git repository** (own remote, own `.gitignore`; listed in this
   repo's root `.gitignore`) running FastAPI. It handles general coaching feedback, transcription,
   and exam endpoints — **not** Cambridge scoring (see `assessment-engine.md` for why one of its
   modules, `evaluator_service.py`, is legacy and unreached). Deployed separately to Render,
   dashboard-managed (see below).

These never call each other directly. The frontend is the only thing that talks to both.

**Teacher dashboard (2026-11-03).** `POST /score` also takes `?mode=&counts=&assignment=` and writes
`exam_attempt_meta` beside the envelope (how the attempt was sat; never in the envelope), and a homework
mock charges `assignment_exam` instead of `exam_attempt`. FastAPI reads `X-Assignment-Id` on Learn feedback
and may charge `assignment_learn_answer` instead of `learn_answer`. Both decisions are the service-role RPC
`assignment_allowance`. Deploy order: migration `20261103091000` → backend → scoring service/frontend
(`docs/systems/teacher-dashboard.md` §9).

## Deploy wiring

- **`render.yaml`** (repo root) defines exactly one service: `french-scoring` (Node,
  `env: node`), built with `npm run build:server`, started with `npm run start:server`, health
  check at `/health`. It does **not** define the FastAPI service.
- **The FastAPI service has no IaC in either repo.** It is dashboard-configured in Render.
  `backend/README.md`'s "Render" section documents its start command
  (`uvicorn main:app --host 0.0.0.0 --port $PORT`) as prose — that file is the only place this
  command exists in either repo.
- **`vercel.json`** (repo root) proxies the frontend's `/api/*` and `/health` requests to the
  FastAPI service's Render host. This is how the browser reaches `backend/` same-origin, avoiding
  CORS. It also rewrites each `dynamic` route in `src/config/routes.ts` (`/scenario/:scenarioId`,
  `/duel/:duelId`, `/junior/:themeId`, the admin `:id` pages) to the app shell, since those have no
  prerendered page. There is deliberately no catch-all, so an unknown path gets a real 404, and with
  `cleanUrls: true` a destination must be extensionless (`/`, `/admin`): a `/index.html` destination
  404s in production — every dynamic route did until 2026-11-02. `vercelRewrites.test.ts` holds both.
- **Offline support and install (2026-11-03).** `/sw.js` is *generated*, never a file in
  `public/`: `src/pwa/serviceWorker.ts` (Web Push + caching) is bundled by esbuild — in production
  by the last step of `npm run build` (`scripts/pwa/buildServiceWorker.ts`, which injects the
  precache list: `/`, every `dist/assets/*` file except maps, the favicon, manifest and small
  icons; ~4.7 MB in ~175 files), in dev by a Vite plugin with an empty list (push
  only, nothing cached, so HMR and the e2e servers are untouched). Hashed files live once in a
  shared `fc-assets-v1` cache; each version's `fc-precache-<hash>` holds its shell and a manifest,
  and the current plus two previous versions keep their files (`src/pwa/swCacheRetention.ts`), so
  an install downloads only files not already on the device (and resumes if interrupted) and a
  tab still on the previous version can open its screens after a deploy. The worker is registered
  only inside the app (signed in or guest), after the first screen is up and the main tabs are
  prefetched (`src/pwa/registerServiceWorker.ts`), so it never competes with the first screen.
- **Code splitting (2026-11-04).** Every routed screen is its own chunk (`src/routing/screens.ts`,
  `lazyScreen`); startup is the entry, `app-core` (the shell's own code) and the `vendor-*`
  chunks — ~0.28 MB compressed, was 1.2 MB in one 4.2 MB file. `vite.config.ts`'s `namedChunk`
  keeps library code and startup app code in stable files so a deploy that touches one screen
  renames ~2 files. Since 2026-11-06 an import map makes names depend only on a chunk's own code
  (`scripts/build/applyStableChunkNames.ts`, run right after `vite build`): one-line changes to a
  screen or to startup code each renamed 1 of ~190 files in testing. Browsers without import maps
  (iOS before 16.4) load `es-module-shims` from `/assets/`. What is cached is decided by
  the pure `src/pwa/swRouting.ts`: page loads network-first with a 3.5 s timeout then the cached
  shell; hashed assets cache-first; Google Fonts; recorded voices from the public `tts-audio`
  bucket (cache-first, 500 newest, range requests answered from the cached file). Everything that
  talks to a server about the learner — `/api/*`, `/health`, `/auth/*`, Supabase REST/auth/
  realtime, the scoring host, PostHog, Sentry — is bypassed and fails offline exactly as before.
  `vercel.json` serves `/sw.js` uncached, `/assets/*` as immutable and the manifest with its MIME
  type. Opened offline with an expired token, `AuthContext` keeps the stored account
  (`src/lib/offlineSession.ts`) until supabase-js refreshes it. Learn answers recorded offline
  are kept in IndexedDB (`src/services/offline/savedAnswers.ts`), uploaded to `/api/transcribe`
  (`purpose: 'learn'`) when the connection returns, and marked from `/learn/saved` through
  Learn's normal path. Once marked, an answer keeps its feedback and is read again from
  `/learn/saved` with no request, so it never spends a second daily answer. Explore greys out modes marked `needsConnection` in `src/data/features.ts`.
- **Supabase Realtime (2026-12-02)** carries only Classe Live's per-game Broadcast nudges (`classe-live:<gameId>`,
  no table publication, no data — `docs/systems/classe-live.md` §3). Public broadcast channels must be allowed in the
  project's Realtime settings; if they are not, Classe Live falls back to polling and still works.
- The scoring service (`french-scoring`) is reached directly by the browser via
  `VITE_SCORING_API_URL` — it is not proxied through `vercel.json`.
- **The Android app (`android/`, 2026-11-03) is not a fourth runtime.** It is a Trusted Web
  Activity: a code-free shell (Google's `androidbrowserhelper`) that opens the live Vercel site
  in the phone's Chrome, so it uses the same frontend, `/api` proxy, Web Push and auth as the
  website and updates with every Vercel deploy. Its identity lives in `android/app-config.json`,
  which `npm run build` also reads to write `dist/.well-known/assetlinks.json` (only when a
  signing-key fingerprint is set there or in the Vercel env var
  `ANDROID_SHA256_CERT_FINGERPRINTS`). Built by `.github/workflows/android.yml`; release steps in
  `docs/guides/android-release.md`.
- **Deploy order for the exam report (Phase 3 Batch A):** backend migration
  `20261003101119_exam_feedback_reports.sql` applied → `server/` (`french-scoring`) → frontend.
  Without the table, `POST /feedback` fails its stored-report lookup and answers 500 before any
  quota charge or model call; without the route, the frontend's report request 404s. Either way
  `ExamResults` falls back to the uncategorised envelope errors. Marks are
  unaffected either way. `/feedback` charges the existing `score` quota row
  (`feedback:{sessionId}`), so no new `ai_quota_limits` row is needed.

## Environment variables

- Root `.env.example` covers the frontend and `server/` (Node scoring service) variables and is
  in good shape.
- `backend/.env.example` is missing several variables that `backend/main.py` reads at runtime:
  `ADMIN_SETUP_SECRET`, `PRONUNCIATION_LOCAL_WHISPER` (the older, endpoint-scoped sibling of the
  documented `LOCAL_WHISPER_ENABLED`), `GROQ_MODEL`, `GROQ_REASONING_EFFORT`, and
  `GEMINI_PROBE_TIMEOUT_SEC`. If you add code that depends on one of these, don't assume a
  deployed environment has it set — check, and consider adding it to the example file as part of
  that change.

### Text-chat providers: Groq + Featherless (2026-11-29)

- **`FEATHERLESS_API_KEY`** (FastAPI; unset = Groq alone, as before). Featherless is an
  OpenAI-compatible pay-as-you-go provider serving the same `openai/gpt-oss-120b`. With both keys
  set, every backend text chat call (Learn feedback + level checklist, examiner prompts, coach chat,
  grammar lessons, role-play, pronunciation coach, `/api/exam/interpret`, scenarios) goes through
  `backend/lib/chat_client.py`: one provider first, the other when the first can't serve it (429,
  413, auth/credit errors, 5xx, network). Whisper stays on Groq; Featherless has no speech-to-text.
- **`CHAT_PROVIDER`** (FastAPI): `""`/`groq-first` (default) Groq first, Featherless backup —
  Groq is ~3 s but its free tier is ~8,000 tokens/minute (about one feedback a minute app-wide);
  `featherless` Featherless first (9-20 s per full feedback, ~$0.0013 each); `groq` Groq only.
- **`FEATHERLESS_MODEL`**, **`FEATHERLESS_REASONING_EFFORT`**, **`FEATHERLESS_BASE_URL`**,
  **`FEATHERLESS_TIMEOUT_SEC`** (FastAPI; defaults in `lib/model_config.py`). `/health` adds
  `featherless_configured` and `chat_provider`; its `groq` field probes Featherless when configured.
- **`AI_PROVIDER_TIMEOUT_SEC`** default is 40 s (was 25) for Featherless's speed; the frontend's
  `ENGINE_TIMEOUT_MS.groq` (45 s, `apiClient.ts`) must stay above it. A Render value of 25 overrides
  the default — raise it there too.
- The Node scoring service (`server/`) does **not** use Featherless: the exam judge is still
  Gemini primary, Groq fallback (`scripts/scoring/providers/judgeFactory.ts`).

### Premium billing variables (2026-11-03)

- **FastAPI (Render dashboard):** `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_MONTHLY`,
  `STRIPE_PRICE_YEARLY` (optional), `BILLING_APP_URL` (optional), `STRIPE_AUTOMATIC_TAX` (optional, `1`).
  Unset `STRIPE_SECRET_KEY` or `STRIPE_PRICE_MONTHLY` = billing off (every billing route but `/status` 503s
  `billing_not_configured`). Stripe's webhook points **directly** at the Render host
  (`/api/billing/webhook`), not through the Vercel proxy. Nothing new on Vercel or `french-scoring`: the
  scoring service reads Premium through the service-role `has_premium()` RPC. Full setup:
  `docs/systems/payments.md` §3.
- **Razorpay (2026-11-04), same FastAPI service:** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`,
  `RAZORPAY_PLAN_MONTHLY`, `RAZORPAY_PLAN_YEARLY` (optional), `RAZORPAY_WEBHOOK_SECRET`,
  `RAZORPAY_TOTAL_COUNT_MONTHLY`/`_YEARLY` (optional). Unset key id, secret or monthly plan = Razorpay off. Its
  webhook also points directly at Render (`/api/billing/razorpay/webhook`). The browser loads
  `https://checkout.razorpay.com/v1/checkout.js` only when a learner pays with Razorpay — a Content-Security-Policy
  added later must allow that script and Razorpay's frames. Setup: `payments.md` §6.
- **Deploy order:** apply backend migration `20261104230000` to production before switching billing on, and
  `20261105090000` before setting the Razorpay keys.
  Either service may deploy first: a missing `premium_daily_limit` column reads as the free limits
  (`main.py`'s `_read_limit_row`, `examAllowance.ts`'s `loadExamPlan`), never as a 503.

### Exam-pronunciation variables (2026-10-06)

- **`EXAM_PRONUNCIATION_ACCESS`** (FastAPI; `off` | `admin` | `all`; unset or anything else = `off`).
  Checked first by `POST`/`GET /api/exam/pronunciation`; anyone it excludes gets 403 `not_enabled`.
  Keep it `off` or `admin` until the calibration and the production guardian-revocation migration
  described in `docs/systems/exam-pronunciation.md` are both done.
- **`AZURE_SPEECH_MAX_CONCURRENCY`** (FastAPI; optional, unset = 1, the F0 limit). Sizes the
  process-wide Azure semaphore and the exam chunker's fan-out. Only valid under the
  single-instance prerequisite in "FastAPI env" below.
- **`VITE_EXAM_PRONUNCIATION_PUBLIC`** (frontend build; `1` shows the UI to non-admins). Convenience
  only — the backend access mode is authoritative.
- **`VITE_EXAM_BATCH_ASR`** (frontend build; unset = on; `0`/`false`/`off` = off). Kill switch for
  marking exam answers from batch ASR: off, the SessionTranscript carries no `recognition` and the
  live captions are marked exactly as before. Needs a frontend redeploy, not a scorer redeploy.
- **`GROQ_WHISPER_MODEL`** (FastAPI; default `whisper-large-v3`, read in `lib/model_config.py`). The
  Whisper model `/api/transcribe` sends to Groq, and the one the exam batch ASR reports in each
  answer's `recognition.primary.model`.
- None of these is in `backend/.env.example` yet.

**Deploy order for exam pronunciation.** Supabase migrations `20261005090000` (ledger, budget,
`('exam_pronunciation', 1000)` quota row) and `20261005100000` (evidence table, `export_my_data`) are
applied in the SQL editor **first** — an unseeded quota feature 503s every call, and without the
ledger `reserve` fails open with a warning — then backend `main`, then the frontend. Until the
migrations are applied the route cannot store evidence.

**Deploy order for the launch usage limits (2026-10-25).** Migration `20261025090000` (`learn_answer`,
`exam_attempt` quota rows) first — applied to production on 2026-10-25 — then backend `main` and the scoring service
(`french-scoring`), then the frontend. Without the rows every Learn answer and every exam submission 503s on the FK.

### Recorded voices (2026-10-24; plan `docs/plans/recorded-voices.md`)

- **Supabase Storage bucket `tts-audio`** (public, project "French Coach"). Holds one MP3 per
  catalogued French line at `<VOICE_KEY_VERSION>/<voice>/<hash>.mp3`, the path
  `src/services/tts/voiceKey.ts` computes (currently `v2/henri/…`). The app reads it anonymously
  over HTTPS (`<VITE_SUPABASE_URL>/storage/v1/object/public/tts-audio/…`); no backend, no Azure
  call and no auth at play time, so guests hear it too. Written only by the manual "Record
  voices" workflow (see CI).
- **`VITE_RECORDED_VOICES`** (frontend build; `1` = on, anything else or unset = off; also needs
  `VITE_SUPABASE_URL`). On, the opted-in screens (exam examiner lines, Learn question text,
  Listening, Shadowing, scenario flashcards) play the recording and fall back to the browser voice
  only when it is French. Off is the rollback: every screen uses the browser voice exactly as
  before. **Set to `1` in Vercel (production only) since 2026-10-24**; preview builds leave it off. Needs a frontend
  redeploy to change.
- **`POST /api/native-voice`** (backend `routers/native_voice.py`; Pronunciation Lab Stage 4b,
  owner D2) — the one exception to "Azure is never called at play time". When ▶ Native finds no
  file for an AI-corrected sentence (How it sounded, the Lab's whole-sentence plays), the app sends
  the sentence's text; the backend answers at once if the file exists, else synthesises it with
  Azure TTS (Henri, the recording script's SSML and format) and uploads it to `tts-audio` at the
  same `voiceKey` path (`backend/lib/voice_key.py`, a port pinned by
  `backend/data/tts/voice_key_vectors.json`, which both repos' tests check). Then the app plays it
  from the bucket as usual. Needs `AZURE_SPEECH_KEY`/`AZURE_SPEECH_REGION`, `SUPABASE_URL`,
  `SUPABASE_SERVICE_KEY` on the FastAPI service (all already set); without them it 503s and the
  app uses the browser voice. Metered twice: quota row `native_voice` (20 new sentences per account
  per UTC day; guests use the in-process guest cap) and the character ledger `azure_tts_usage`
  against `azure_tts_budget.cap_characters` (ships at 50,000 a month — F0's 500k characters are
  shared with the "Record voices" workflow; change it with an `UPDATE`, no migration). Only reached
  while `VITE_RECORDED_VOICES=1` (the app never asks otherwise).
  **Deploy order:** migration `20261028090000_native_voice_tts.sql` (applied to production 2026-10-28) first (the quota row is an FK;
  without it every request 503s — harmless, the app falls back), then backend, then frontend.

### Sentry error tracking (2026-10-24)

One Sentry project per surface; each is off until its DSN is set.

- **Frontend (Vercel build env):** `VITE_SENTRY_DSN` (React project DSN — errors only leave
  production builds), plus `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT` so `vite.config.ts`
  uploads source maps (then deletes them from `dist/`). Release = `VERCEL_GIT_COMMIT_SHA`,
  environment = `VERCEL_ENV`. A bad token only warns; it never fails the build.
  `src/services/telemetry/telemetryService.ts` (init, `captureError`) + `sentryFilters.ts`.
- **`french-scoring` (Render):** `SENTRY_DSN` (Node project DSN). Release = `RENDER_GIT_COMMIT`.
  Errors only, no traces (the ESM bundle isn't started with `node --import`). `server/sentry.ts`.
- **FastAPI (Render dashboard):** `SENTRY_DSN` (Python project DSN). Release = `RENDER_GIT_COMMIT`,
  traces 5%. `backend/lib/observability.py`. Single-worker config is unchanged.
- **Wiring check for either backend:** set `SENTRY_TEST_EVENT=1` on the Render service; each boot
  then sends one "Sentry test event" issue. Remove it afterwards.

### PostHog product analytics (2026-10-26)

Frontend only, off until the key is set. **Vercel build env:** `VITE_POSTHOG_KEY` (the project API
key, `phc_…`) and optionally `VITE_POSTHOG_HOST` (default `https://us.i.posthog.com`; set
`https://eu.i.posthog.com` for an EU project). Build-time, so a redeploy is needed after setting it.
Only production browser builds send anything; dev, tests and the prerender never load the SDK.
`app_version` = `VERCEL_GIT_COMMIT_SHA` (the Sentry release). Code: `src/services/telemetry/`
(`telemetryService.ts`'s `track()` and the event union, `posthogClient.ts` the transport,
`AnalyticsTracker.tsx` identity/page views). No backend involvement. Ad blockers block the
default host for some visitors; a Vercel rewrite proxy (`/ingest/*` → PostHog) would recover them.

### `VITE_SCORING_API_URL` — no fallback

`src/services/exam/scoringApiClient.ts` reads `VITE_SCORING_API_URL`. If it's unset:
- The health ping (`pingScoringServiceHealth`) silently no-ops.
- `submitForScoring` and `pollScoreStatus` both throw `ScoringApiError` — there is no fallback
  scorer. Exam scoring hard-fails and `ExamMode.tsx` shows no marks.

**Whether `VITE_SCORING_API_URL` is set in production Vercel cannot be verified from either
repo.** If you're debugging a report of exam scoring not working in production, check the Vercel
project's environment variables directly rather than assuming.

## Production reality checks (ship-readiness Phase 0)

The ship-readiness roadmap's Phase 0 asks five questions the repo can't answer on its own. What
the code confirms is recorded here; the dashboard / live-service findings are filled in against
production and then treated as the record. **Last repo pass: 2026-09-09.**

### What the repo confirms (verified 2026-09-09)

- **The committed `dist/` build has the scoring path dead-code-eliminated.**
  `src/services/exam/scoringApiClient.ts:18` resolves `SCORING_API_BASE` from
  `import.meta.env.VITE_SCORING_API_URL ?? ''`. In the committed `dist/assets/index-*.js`,
  `submitForScoring` and `pollScoreStatus` are both minified to
  `function(){throw new oc("Scoring service is not configured (VITE_SCORING_API_URL unset)")}` —
  i.e. the last local build ran with the var unset. This says nothing about Vercel's build, but
  it does mean any build shipped without the var makes exam scoring throw synchronously inside
  `submitForScoring` (a hard fail, not an infinite spinner — the spinner-hang failure mode is
  the separate no-deadline polling bug in `ExamMode.tsx`).
- **`.env.local` sets only** `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` —
  no `VITE_SCORING_API_URL`, no `VITE_SENTRY_DSN`.
- **`.env.example`** ships `VITE_SCORING_API_URL=` empty, commented "Empty/unset means ExamMode
  shows no marks."
- **`render.yaml` `french-scoring`** declares `GEMINI_API_KEY`, `GEMINI_MODEL`, `GROQ_API_KEY`,
  `GROQ_MODEL`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `CORS_ORIGINS` (all `sync: false`) and
  `SCORING_DEBUG='1'`. It does **not** declare `VITE_API_URL`.
- **`CORS_ORIGINS` unset ⇒ reflect every origin.** `server/index.ts:83` —
  `cors({ origin: CORS_ORIGINS.length > 0 ? CORS_ORIGINS : true })`.
- **`VITE_API_URL` unset in the scoring service ⇒ `http://localhost:8000`.**
  `server/resolveQuestionSet.ts`. In production this means published question sets never
  resolve from the content API, so every set falls back to the in-repo fixture. Since the exam
  overhaul's fix step A (2026-09-23) the server's offline registry is the same 10-set
  `src/data/exam/bank/fixtures/index.ts` the browser uses (previously only
  `original-practice-001`, so sets 002–010 400'd). Fixture ↔ backend-JSON hash parity is
  checked by `npx tsx scripts/authoring/checkFixtureParity.ts <backend>/data/igcse`; drift
  would 409.
- **Judge model IDs are now env-driven everywhere (Phase 2.1, resolved).** Node's
  `scripts/scoring/providers/geminiJudge.ts`/`groqJudge.ts` read `process.env.GEMINI_MODEL` /
  `GROQ_MODEL` (falling back to `gemini-2.5-flash-lite` / `openai/gpt-oss-120b` only when
  unset; the Groq default was `llama-3.3-70b-versatile` until 2026-09-23, which Groq has
  retired, so the fallback was dead wherever `GROQ_MODEL` was unset. `main.py` records
  `gemini-2.5-flash-lite` as retired for new keys too, so set `GEMINI_MODEL` explicitly), matching `backend/main.py`'s existing `GEMINI_MODEL`/`GROQ_MODEL` pattern;
  `render.yaml`'s `french-scoring` service now declares both as `sync: false` envVars.
  `backend/exam_controller.py` and `backend/scenario_generator.py` were also migrated onto the
  same two env vars (previously hardcoded `llama-3.3-70b-versatile` / `gemini-2.0-flash` /
  `gemini-1.5-flash`, ignoring `main.py`'s overrides). Verify whichever literal is currently the
  fallback default is still a live model ID before relying on the fallback in prod —
  `/health` (see below) now surfaces a `model_not_found`-shaped failure without inference cost.
  `backend/evaluator_service.py` still hardcodes dead IDs — unreached from `src/`, out of scope
  (slated for deletion under Phase 6.1).
- **`/health` on the Node scoring service now probes provider model IDs without paying for
  inference (Phase 2.1).** `server/index.ts` calls `groqClient.models.retrieve(model)` /
  `geminiClient.models.get({ model })` — metadata-only SDK calls, not `generateContent`/
  `chat.completions.create` — cached 60s on success / 5s on failure
  (`server/healthProbe.ts`), mirroring `backend/main.py`'s `_probe_groq`/`_probe_gemini` cache
  shape without that endpoint's per-poll paid-inference cost (a residual issue on the FastAPI
  side, not fixed here — out of scope for this Node-service change).
- **FastAPI has no IaC.** Its env is Render-dashboard-only. `backend/README.md` documents the
  start command as `uvicorn main:app --host 0.0.0.0 --port $PORT` — no `--proxy-headers`, so the
  socket peer is Render's edge. slowapi therefore keys on the verified user id, and otherwise on
  `lib/guest.py`'s `client_ip` (security review F6), which is also a guest's id: the
  X-Forwarded-For entry `TRUSTED_PROXY_HOPS` (backend env, default 1) places from the right,
  i.e. the address the outermost trusted proxy appended — never the first entry, which the caller
  writes. Browser traffic is Vercel → Render, so with 1 every guest coming through Vercel may share
  Vercel's egress address (strict, never spoofable). Setting 2 gives each guest their own address
  only if Vercel overwrites the header with the client's address, and then a caller going straight
  to `french-coach-backend.onrender.com` can choose theirs; neither was checked against the live
  services.
- **`POST /api/admin/roles` now needs a two-key handshake (Phase 1.2).** It grants the `admin`
  role only when **both** `ADMIN_SETUP_ENABLED=true` **and** a matching `ADMIN_SETUP_SECRET` are
  set; otherwise it 404s (not 403 — the route is not advertised). Previously it was gated on the
  secret alone, so setting `ADMIN_SETUP_SECRET` at all made it a live unauthenticated
  admin-grant path. Both vars still stay unset in prod once the first admin is seeded — the code
  change is defence-in-depth on top of that.
- **FastAPI interactive docs are OFF by default (Phase 1.2).** `/docs`, `/redoc`, `/openapi.json`
  return 404 unless `ENABLE_API_DOCS=true` (intended for staging only). `GET /metrics` is now
  `Depends(require_admin)` — it returns 401/403 (or 503 if `SUPABASE_JWT_SECRET` is unset) rather
  than serving the `by_endpoint` traffic map anonymously.
- **CORS on FastAPI is an explicit origin list, no wildcard fallback.** `backend/main.py:143-153`
  reads `CORS_ORIGINS` (comma-separated, trailing slashes stripped), defaulting to
  `localhost:5173,localhost:3000,frenchcoach.vercel.app,french.beyondthebasics.me`. Unlike the
  Node `server/` (which reflects every origin when `CORS_ORIGINS` is unset), this is safe as-is.
- **`backend/evaluator_service.py:217,235` is the one remaining hardcoded-model-ID site** — see
  the judge-models entry above; unreached from `src/`, out of scope (Phase 6.1 deletion).

### To verify against production and record here

| # | Check | Where | Finding |
|---|---|---|---|
| 1 | `VITE_SCORING_API_URL` set, HTTPS? | Vercel → Project → Settings → Environment Variables | ⚠️ **not yet confirmed which Render service it points to** — see "scoring service identity" below |
| 1 | `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` set? | same | ✅ set (2026-09-15) |
| 1 | `VITE_SENTRY_DSN` set? | same | ❌ **not set** — Sentry is not receiving prod errors (2026-09-15) |
| 2 | `french-scoring`: `CORS_ORIGINS` = the real frontend origin(s), no trailing slash? | Render → `french-scoring` → Environment | ⚠️ see "scoring service identity" below |
| 2 | `french-scoring`: `VITE_API_URL` = the FastAPI host? (else question-set resolution is broken) | same | ⚠️ see "scoring service identity" below |
| 3 | FastAPI service: full env var list + start command — paste into "FastAPI env (captured)" below | Render → FastAPI service → Environment / Settings | ✅ 11 vars captured 2026-09-15, see below; start command not yet captured |
| 3 | FastAPI: `ADMIN_SETUP_SECRET` **and** `ADMIN_SETUP_ENABLED` both **unset**? | same | ✅ neither appears in the captured list (2026-09-15) |
| 3 | FastAPI: `ENABLE_API_DOCS` **unset** in prod? | same | ✅ not in the captured list |
| 3 | FastAPI: `AZURE_SPEECH_KEY` / `AZURE_SPEECH_REGION` present? | same | ✅ both present (2026-09-15) |
| 3 | FastAPI: `SMTP_HOST`/`SMTP_USER`/`SMTP_PASSWORD`/`SMTP_FROM`/`APP_ORIGIN` set? | same | ❌ **none present** — guardian-consent email is on the copy-link fallback in prod |
| 4 | `POST $SCORING/score` with a real JWT — 200 envelope, or 500 "Both judge providers failed"? | curl / probe below | ⛔ **blocked — cannot obtain a JWT**, see "auth is broken" below |
| 5 | Groq / Gemini / Azure consoles — anomalous spend since the backend went public unauthenticated? | provider dashboards | _pending_ |

### ⛔ Auth is broken in production, found 2026-09-15 — blocks item 4 and all manual testing

Both sign-up paths fail end to end. Nothing in either repo can fix this — both are pure Supabase /
Google Cloud dashboard configuration:

- **Email/password sign-up**: the confirmation email never arrives (checked, not in spam).
  `signUp()` (`src/context/AuthContext.tsx:139`) is a bare `supabase.auth.signUp()` — delivery is
  entirely Supabase Auth's email config. Default Supabase SMTP has a very low hourly send cap and
  is commonly spam-filtered. **Fix**: Supabase Dashboard → Authentication → Emails, check
  rate-limit/logs; then set up custom SMTP (Authentication → Settings → SMTP Settings) — **Resend
  is already paid for and wired** (`RESEND_API_KEY`, used by `sendNotifications.ts`), so pointing
  Supabase Auth's SMTP at the same Resend account is the natural fix rather than a new vendor.
- **Google OAuth**: fails with `Error 401: deleted_client` — "The OAuth client was deleted."
  `signInWithOAuth('google')` (`AuthContext.tsx:167`) just calls
  `supabase.auth.signInWithOAuth({ provider: 'google' })`; the Google Cloud OAuth 2.0 Client ID
  that Supabase's Google provider references has been deleted from Google Cloud Console (or the
  whole GCP project was). This **confirms and supersedes** the "External app registrations don't
  exist yet" line in the OAuth section below — one did exist and is now gone. **Fix**: Google
  Cloud Console → APIs & Services → Credentials → new OAuth 2.0 Client ID (Web application,
  authorized redirect URI = `https://<project-ref>.supabase.co/auth/v1/callback`) → paste the new
  Client ID + Secret into Supabase Dashboard → Authentication → Providers → Google.
- **Net effect**: no one can currently create an account or sign in on this deploy. This blocks
  more than Phase 0 item 4 — it blocks manually verifying *any* of the Phase 1–4 work already
  landed. Treat as higher priority than finishing the rest of this checklist.

### ⚠️ Scoring service identity is unresolved — two Render services exist

- **`french-coach-backend`** (`srv-d7k8bl5ckfvc73bh0obg`, Python, repo
  `RXcodeWalker/french-coach-backend`) — the FastAPI `backend/` service. 11 env vars captured,
  see below.
- **`french-scoring-a11-stub`** (`srv-d9d05i57vvec73einlg0`, Node, repo
  `RXcodeWalker/frenchcoach2.0`, `https://french-scoring-a11-stub.onrender.com`) — **not** the
  `french-scoring` name `render.yaml` declares, and carries only 4 env vars: `GEMINI_API_KEY`,
  `GROQ_API_KEY`, `SUPABASE_SERVICE_KEY`, `SUPABASE_URL`. No `CORS_ORIGINS`, no `VITE_API_URL`, no
  `SCORING_DEBUG`, no `GEMINI_MODEL`/`GROQ_MODEL`. The `-a11-stub` name strongly suggests this was
  a throwaway service used to verify the "A11" client-disconnect behavior noted in
  `server/index.ts`'s header docblock, left running rather than the real deploy.

**Resolve before trusting anything else in this section**: check what `VITE_SCORING_API_URL` is
actually set to in Vercel.
- If it points at `french-scoring-a11-stub.onrender.com` (or no other scoring service exists under
  the account), **that stub is production** — it needs `CORS_ORIGINS` and `VITE_API_URL` added
  immediately (right now it reflects every CORS origin per `server/index.ts:83`, and question-set
  resolution falls back to `localhost:8000` per `resolveQuestionSet.ts:20`), and should be
  renamed/redeployed to match `render.yaml`'s `french-scoring` so infra-as-code actually describes
  what's running.
- If it's confirmed unused, delete it — it's a live instance holding real `GEMINI_API_KEY` /
  `GROQ_API_KEY` / `SUPABASE_SERVICE_KEY` values with no CORS restriction and no rate limiting.

### Item 4 — the check that says whether exam mode works at all

Set `SCORING` to the `french-scoring` host and `JWT` to a real Supabase access token (dev
console: `(await supabase.auth.getSession()).data.session.access_token`).

```bash
# (a) Reachability + auth only — judge NOT exercised.
curl -sS -i -X POST "$SCORING/score" \
  -H "Authorization: Bearer $JWT" -H "Content-Type: application/json" -d '{}'
# 401            -> JWT rejected
# 400 "invalid transcript" -> service up, auth OK (does not prove scoring works)
# 5xx / no response        -> boot/deploy problem, stop here
```

```bash
# (b) Exercises the exact provider path POST /score uses, with the prod keys.
# Run from the repo root with GEMINI_API_KEY / GROQ_API_KEY exported to the
# values configured on the french-scoring Render service.
npx tsx -e "
import { createJudgeWithFallback } from './scripts/scoring/providers/judgeFactory';
const { judge, getLastCallMetadata } = createJudgeWithFallback();
judge({ prompt: 'Reply with the JSON {\"ok\":true} and nothing else.' })
  .then((r) => console.log('OK', getLastCallMetadata(), r))
  .catch((e) => { console.error('FAIL', e.message); process.exit(1); });
"
# 'FAIL Both judge providers failed. ... model_not_found / not available'
#   -> the DEFAULT_MODEL fallback literals, GEMINI_MODEL/GROQ_MODEL env reads, and
#      render.yaml entries are all in place (Phase 2.1) — a failure here now most
#      likely means the *configured* GEMINI_MODEL/GROQ_MODEL values on Render (or
#      the fallback literals, if unset) are themselves no longer live model IDs.
```

### FastAPI env (captured, 2026-09-15 — `french-coach-backend`, `srv-d7k8bl5ckfvc73bh0obg`)

Start command: not yet captured (Settings tab).

11 variables set: `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, `CORS_ORIGINS`, `GEMINI_API_KEY`,
`GROQ_API_KEY`, `SUPABASE_JWT_SECRET`, `SUPABASE_SERVICE_KEY`, `SUPABASE_URL`,
`WHISPER_COMPUTE_TYPE`, `WHISPER_DEVICE`, `WHISPER_MODEL`. Not present: `ADMIN_SETUP_SECRET`,
`ADMIN_SETUP_ENABLED`, `ENABLE_API_DOCS`, `GEMINI_MODEL`, `GROQ_MODEL` (so both ride their code
fallback defaults in prod — re-verify those defaults are still live model IDs), any `SMTP_*` /
`APP_ORIGIN` var, `LOCAL_WHISPER_ENABLED` / `PRONUNCIATION_LOCAL_WHISPER` (local Whisper stays off
by default, consistent with the 512MB-instance constraint). Values themselves are masked in the
dashboard — only presence/absence was checked.

**Single instance, single worker is a prerequisite** (exam-pronunciation plan, 2026-10-05): the
service runs `numInstances: 1` with no `--workers`, and every Azure Speech call is serialised by a
process-local `asyncio.Semaphore` sized by the optional env var `AZURE_SPEECH_MAX_CONCURRENCY`
(unset = 1, the F0 limit). That is dashboard config, not code — if the service ever scales out
(`numInstances > 1`, `--workers`, autoscaling), replace the semaphore with a Supabase lease row
held per Azure call. Render's deploy overlap (old + new instance briefly together) surfaces as an
Azure 429, which `_run_with_retries` retries.

## OAuth — Google provider is broken in production (found 2026-09-15)

`signInWithOAuth` (`src/context/AuthContext.tsx`) and the Google/Microsoft buttons
(`src/screens/Auth.tsx`) are implemented, but two things block treating this as shipped:

- **The Google OAuth Client ID has been deleted from Google Cloud Console** (`Error 401:
  deleted_client` on sign-in attempt, 2026-09-15) — a registration did exist at some point and is
  now gone; see the "Auth is broken" callout above for the fix. Microsoft/Azure AD status is
  unverified — check the same way.
- **The five-case identity-linking behavior has not been verified** against a non-production
  Supabase project (password → OAuth same-email merge, OAuth → OAuth same-email merge,
  unconfirmed-password-signup must NOT silently merge, re-sign-in resolves to the existing
  linked account). `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` passing
  says nothing about this — it needs real-browser round-trips against real consent screens.

Do not treat OAuth sign-in as production-ready until both are done.

## CI

`.github/workflows/ci.yml` (added with the 0520 conduct plan, Batch 7) runs on every push and
pull request: it checks out the public `french-coach-backend` repo into `backend/` (same-named
branch, else `main`), then `npm run typecheck`, `typecheck:server`, `lint`, the full `npm test`,
`authoring:check` and `authoring:parity` (fixtures vs `backend/data/igcse/*.json`). It does
not run `typecheck:scripts` (3 known errors), `score:golden` or `e2e:exam`; those stay local.
The backend repo has its own CI (`pytest tests/ -q`). The four workflows below are scheduled
jobs, none of which run tests.

`record-voices.yml` ("Record voices"; not one of the scheduled jobs below: manual `workflow_dispatch`
only, inputs `dry_run`, `limit`, `align_only`) runs `npm run voices:record`: it records every line in `scripts/tts/collectLines.ts`'s catalogue
not already in the `tts-audio` bucket with Azure text-to-speech (F0, throttled) and uploads it.
Secrets: `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`
(a dry run needs none). A second job, `align` (after `record`, or alone with `align_only`), runs `npm run voices:timings`: it force-aligns the stored MP3s and writes each sentence's word-timing JSON beside it for Shadow-along — Supabase secrets only, 0 Azure characters (docs/plans/shadow-along.md). Re-run it after editing any catalogued French text; until then the new
line plays in the browser voice. With the Pronunciation Lab's words and model-answer sentences
(Stage 4) the catalogue is ≈ 11k lines / 393k characters: the first full recording is ≈ 9 h at
Azure F0's 20 requests a minute, so it takes two runs (the job's limit is 350 min) and the second
resumes; F0's 500k characters a month is the ceiling to watch.

**Deploy-time step, manual, not in CI:** when the rewritten 0520 sets go live, expire open duels
on them with `backend/supabase/ops/expire_open_duels_at_deploy.sql` (D11; run by hand right after
`python seed_igcse_questions.py`; deliberately not a migration).

- `daily-challenge-seed.yml`, `league-weekly-assignment.yml`, and the reusable
  `scheduled-rpc.yml` they call — a single Supabase RPC invocation per run, no outbound
  network calls beyond that. Since the 2026-11-26 relaunch (`daily-challenge-and-leagues.md`)
  neither is required: the first request of a day builds that day's challenge, and any
  `get_my_league()` call (or XP write) finalizes a past league week — the workflows only
  do it earlier.
- `teacher-digest.yml` (teacher dashboard) — hourly, runs `scripts/scheduledJobs/sendTeacherDigest.ts`,
  which emails each class's teacher on Monday 07:00–08:59 in the class's time zone (Resend; claim-before-send
  on `teacher_digest_log`). Secrets `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, optional `RESEND_API_KEY`; repo
  variables `APP_BASE_URL` (default `https://french.beyondthebasics.me`) and `NOTIFY_FROM_EMAIL` (as below). `docs/systems/teacher-dashboard.md` §6.
- `notifications-streak-and-goal.yml` (Phase 4.3; retention loop 2026-11-03) — hourly, runs
  `scripts/scheduledJobs/sendNotifications.ts` once per job (`daily_nudge`, `weekly_report`;
  spec `docs/systems/retention-notifications.md`). This is the first workflow that makes outbound
  HTTP calls the database can't make itself: Web Push (via `web-push`, VAPID-signed) to each
  user's subscribed devices, and Resend (email) for the Sunday weekly progress email (learner +
  optional parent copy) and as the nudge fallback when every push attempt fails. Reads
  candidates from the `get_daily_nudge_candidates` / `get_weekly_report_candidates` RPCs
  (service-role only, backend migration `20261104120000_retention_loop`, applied to production 2026-11-07) and claims an at-most-once send attempt via a `notifications_log`
  upsert before sending — see the script's own header. Secrets (GitHub Actions repo secrets,
  not exposed to the client except `VITE_VAPID_PUBLIC_KEY`): `VAPID_PUBLIC_KEY` /
  `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` (Web Push signing) and `RESEND_API_KEY` (email; without
  it `weekly_report` is skipped), alongside `SUPABASE_URL` / `SUPABASE_SERVICE_KEY`. Optional
  repo **variables**: `APP_URL` (origin the links point at, default
  `https://french.beyondthebasics.me`) and `NOTIFY_FROM_EMAIL` (default
  `FrenchCoach <notifications@mail.french.beyondthebasics.me>` — must be on a Resend-verified domain; `mail.french.beyondthebasics.me` is the verified one, and the Resend API key is restricted to it). The client
  half (`src/services/notifications/pushService.ts`, `learnerSnapshot.ts`, the service worker `src/pwa/serviceWorker.ts`) needs
  `VITE_VAPID_PUBLIC_KEY` set wherever the frontend is built (Vercel).
- `feedback-notify.yml` (2026-11-04) — hourly at :17, runs
  `scripts/scheduledJobs/sendFeedbackDigest.ts`: emails every new in-app "Send feedback"
  message (`public.user_feedback`, written only through the `submit_feedback` RPC — backend
  migration `20261104090000`, applied to production 2026-11-04; the service key's SELECT and UPDATE
  are `20261113140000`, applied 2026-11-13, because the first migration never granted `service_role`) to `FEEDBACK_NOTIFY_EMAIL` through Resend, one email per message
  with Reply-To set to the sender's address when they left one. Claims a row (`notified_at`)
  before sending and releases it if Resend fails. Secrets: `SUPABASE_URL` /
  `SUPABASE_SERVICE_KEY` (required), `RESEND_API_KEY` + `FEEDBACK_NOTIFY_EMAIL` (without
  them the run only warns and messages wait in the table), optional `FEEDBACK_FROM` (default
  `FrenchCoach Feedback <feedback@mail.french.beyondthebasics.me>`).
  The client half is `src/features/contact/` (desktop side rail, Profile → Help & feedback,
  the crash screen); optional `VITE_CONTACT_EMAIL` shows a "prefer email?" address in it.

**Known gap (2026-10-09): none of these repo secrets have ever been set.** Every run of all
three scheduled jobs since they were added has failed with empty `SUPABASE_URL` /
`SUPABASE_SERVICE_KEY`, and production shows the result: zero `daily_challenge_assignments`,
zero `league_assignment_runs`, zero `push_subscriptions`, zero `notifications_log` rows.
The code and RPC grants are fine; only the secrets are missing. Each job now runs a
"Check required secrets" step before `npm ci` that names any missing secret in the run's
annotations. Fix: add `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` (service-role key, never the
anon key), `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` (e.g.
`mailto:you@example.com`; generate the pair with `npx web-push generate-vapid-keys`) and,
optionally, `RESEND_API_KEY` under GitHub → Settings → Secrets and variables → Actions; set
`VITE_VAPID_PUBLIC_KEY` on Vercel to the same public key and redeploy; then run each
workflow once via "Run workflow" to confirm it goes green.
