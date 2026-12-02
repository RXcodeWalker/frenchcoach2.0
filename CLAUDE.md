# CLAUDE.md

Guidance for Claude Code working in this repository. Keep this file lean — if something can be discovered from the code or from `docs/`, it doesn't belong here.

## What This Is

A French speaking-practice app for IGCSE/A-Level learners (Vite + React + TypeScript frontend, localStorage-first state). Users record spoken French, get AI feedback, earn XP, and track skill mastery. The project is mid-rewrite of its **Cambridge IGCSE French (0520) speaking scorer** — the "Assessment Engine" — replacing older ad hoc scoring logic with a single audited, three-layer pipeline.

## Owner Directive — MVP Stage (2026-10-24)

**Privacy, data-protection and under-18/child-safety law are deferred — don't spend effort on them.** The owner treats this as a test app while building the MVP; that work comes later, when the owner asks for it. So: don't add privacy scrubbing, PII allow-lists, consent work or legal-compliance tasks to new features, and don't push back on sending user data (e.g. email) to tools like Sentry. Existing consent gates and their tests stay as they are (don't rip them out either — that's a separate decision). Security is not deferred: auth tokens, cookies and API keys still never go to third parties.

## Three Runtime Surfaces — Don't Conflate Them

1. **`src/`** (this repo) — the React frontend.
2. **`server/`** (this repo, separate deploy) — a Node service that hosts the **Cambridge scoring API**. It imports `scoreAttempt` from `scripts/scoring/scoreAttempt.ts` directly. It also hosts `POST`/`GET /feedback`, the post-marking exam report (`server/feedbackRoute.ts`), which reads a persisted envelope and never changes a mark. Deployed per `render.yaml` (`french-scoring` service).
3. **`backend/`** — a **separate git repository** (own remote, own `.gitignore`, listed in this repo's root `.gitignore`) running FastAPI. It handles general coaching feedback, transcription, and exam endpoints — **not** Cambridge scoring. Before editing it, run `git -C backend status` (expect clean) and `git -C backend push` after committing there; this repo's history is no safety net for `backend/` changes. Vercel proxies `/api/*` to the deployed FastAPI service (see `vercel.json`); the scoring service is a separate Render host.

`backend/evaluator_service.py` *does* contain a second, unsourced Python rubric — it is legacy and unreached from `src/` (zero callers), not a design intent. See `docs/decisions/0003-node-engine-is-the-authoritative-scorer.md` for the evidence; don't "fix" its rubric to match `rubric.ts`, that's out of scope for any documentation or normal feature change.

**The Android app (`android/`) is not a fourth surface:** it is a Trusted Web Activity that opens the live site in the phone's Chrome (no WebView — a WebView has no `SpeechRecognition`, which the exam needs). Website changes reach it with every Vercel deploy; only `android/app-config.json` (package id, colours, version, signing fingerprints) changes the shell. Release steps: `docs/guides/android-release.md`.

Full topology (deploy wiring, env vars, known unknowns): `docs/systems/topology.md`.

## Core Architectural Rules

1. **Two exam programmes, no abstraction.** The Assessment Engine (`src/domain/igcse/`) scores Cambridge IGCSE French (0520) only — "hard-constraint #1" in `rubric.ts`, ADR 0001. IB DP French B is a second, separately sourced programme in `src/domain/ibdp/` (ADR 0019, spec `docs/systems/ibdp-french-b.md`); the two never import each other. No generic rubric engine, no `ExamBoard` abstraction, no multi-board future-proofing.
2. **Three-layer scoring pipeline, never collapsed:** deterministic evidence extraction (`evidence/`) → constrained LLM judgement (`judgement/`) → deterministic guardrails (`guardrails/`) → persisted `ScoringEnvelope` (`envelope/`). Don't replace with pure-deterministic or unrestricted-LLM scoring. See `docs/decisions/0002-three-layer-scoring-pipeline.md` and `docs/systems/assessment-engine.md`.
3. **Every rubric number is sourced.** Mark ranges, band descriptors, and thresholds must trace to the programme's official document — for 0520, the Teacher/Examiner Notes booklet cited in `src/domain/igcse/rubric.ts`; for IB, the Language B guide cited page by page in `src/domain/ibdp/` (gaps listed in its `unsourced.ts`). Anything uncertain is marked `UNVALIDATED`, not guessed.
4. **All frontend app state flows through `AppContext`'s single reducer** + the three localStorage services. Don't introduce parallel state stores for existing app data.
5. **Calibration and validation datasets stay separate**, and validation-corpus availability is never assumed. Ask before assuming any graded/held-out corpus exists rather than inferring it from code.
6. **Examiner-voice practice feedback (Learn and the Coached rail) never emits a mark, band, or grade.** See `docs/decisions/0005-examiner-feedback-emits-no-marks.md` and `docs/decisions/0009-feedback-after-marking-cannot-change-marks.md`.

## Documentation map

- `docs/README.md` — the full map (one line per doc), authority model, and citation decoder.
- `docs/systems/` — how the app fits together and what it must do, one spec per system (`topology.md`, `assessment-engine.md`, `data-model.md`, …; the per-file list is in `docs/README.md`). Most are live specifications (not plans) with `§`-numbered sections cited across the codebase as `<spec> §N` — never renumber their sections.
- `docs/guides/` — how to do a recurring task: `content-authoring.md`, `corpus-matrix.md`, `learn-demands.md`, `development.md` (commands, test suites, Assessment-Engine change procedure), `android-release.md`, `learn-marking-test-protocol.md`. `docs/guides/review/` holds the generated G2 review sheet for the question bank (regenerate with `authoring:review-sheet -- --all`, never hand-edit).
- `docs/decisions/` — ADRs, append-only, the authority for "why is it this way."
- `docs/archive/` — historical only, authoritative for nothing.
- `.claude/rules/` — per-area known traps (see **Known Traps** below).
- `verification-log.md` (repo root) — append-only Assessment Engine audit trail: what was verified, when. Never evidence that something is *currently* true.

### Citation decoder

Some source comments cite design documents that no longer exist (`docs/architecture/NN-*.md`, `roadmap.md`, `S0`–`S17`) or were never committed. Where the rule mattered it has been restated inline or captured in `docs/decisions/`. Any remaining such citation is historical: it records that a decision was made, not what it was. Do not reconstruct these documents, including from git history — use the code, its tests, and `docs/decisions/`; if the rationale isn't there, ask.

**Exception:** a bare `docs §N` in `src/domain/learn/**` refers to `docs/systems/learn-adaptive-difficulty.md`; a bare `Shop plan §N` (or `docs §N` in shop/economy code) refers to `docs/systems/shop-economy.md`. Both are live specs — do not "repair" them.

## Source of Truth

| Question | Look here |
|---|---|
| Assessment Engine design/rationale | `docs/systems/assessment-engine.md` + the relevant ADR |
| Examiner conduct rules (what the engine asks, when) | `docs/systems/exam-conduct-0520.md` (`exam-conduct §N` in code) |
| Current scoring pipeline behavior | `src/domain/igcse/` itself, and its `__tests__/` (especially golden-transcript regressions) |
| What's actually been verified so far | `verification-log.md` (repo root) — append here, don't just claim a gate passed |
| Content wording/register/authoring rules | `docs/guides/content-authoring.md`, `docs/guides/corpus-matrix.md` |
| Runtime topology, deploy wiring, env vars | `docs/systems/topology.md` |
| Current runtime behavior of anything else | The code. `README.md` describes intent, not necessarily current state. |

## Development Workflow

**Always push after committing — no exceptions, no "I'll push later."** This repo commits straight to `main` (no feature branches). Every `git commit` in this repo is followed by `git push` in the same turn, and every commit made inside `backend/` (its own separate git repository — see **Three Runtime Surfaces**) is followed by `git -C backend push` (or `git push` from within `backend/`) in the same turn. A commit that isn't pushed doesn't count as done.

**General app changes:** inspect the relevant screen/service and its existing contracts → implement the smallest correct change → `npm run typecheck` + `npm test` for touched areas → `npm run lint` → review the diff → **update `CLAUDE.md` in the same session if the change makes a claim in it stale or incomplete**, then update `README.md`/other docs if documented behavior changed.

**Assessment Engine changes** (`src/domain/igcse/`, `server/`, `scripts/scoring/`, `scripts/stt/`): higher-risk than a normal change — see `src/domain/igcse/CLAUDE.md` and `docs/guides/development.md`'s Assessment-Engine change procedure before touching `evidence/`, `judgement/`, `guardrails/`, `envelope/`, or `rubric.ts`.

Full command list, the three test suites, and what each command does/doesn't cover: `docs/guides/development.md`.

## Keeping This File Current

`CLAUDE.md` and `.claude/rules/` are only useful if they match the repo. **Before ending any implementation task, check whether it made one of these true, and if so, edit the relevant file in the same session — don't defer it:**

- A new runtime surface, or a change to how the three existing ones relate → update **Three Runtime Surfaces** and `docs/systems/topology.md`.
- A new invariant you had to introduce or enforce (a new "don't do X" you'd want the next session to know) → add it to the matching `.claude/rules/<area>.md` (or **Core Architectural Rules** if it applies repo-wide), not just the commit message. A new area gets its own rule file with a `paths:` list and a row in the table below.
- A doc `CLAUDE.md` points to (in **Source of Truth** or **Documentation map**) is added, moved, or deleted → update the pointer.
- A canonical-implementation claim in a rule file turns out to be wrong (you find a second XP formula, a "dead code" path that's now wired up, etc.) → correct it, don't leave it for a future audit.
- A `docs/` move or reorganization → update **Documentation map** to match. A file moved or renamed → check the `paths:` globs of the rule files that name it.

**Size discipline — this is how the file got to 134 KB before:** a trap entry states the current invariant and where it is enforced (usually a test). It is not a changelog: no lists of batches, no "raised from X to Y on date", no history of what used to be true — that goes in `verification-log.md`, the commit message, or the system spec. When you update an entry, replace the stale sentence rather than appending a dated amendment. The root `CLAUDE.md` is loaded every session: only add to it what applies to almost every task; everything area-specific goes in a rule file.

If none of these apply, don't touch `CLAUDE.md` or the rules — a diff here on every change is as bad as a stale file.

## Validation Commands

```bash
npm run dev                              # Vite dev server
npm run build                            # production build
npm run typecheck                        # tsc --noEmit, tsconfig.app.json (src/ only)
npm run lint                             # ESLint
npm test                                 # vitest run (repo-wide)
```

Full command list including `score:golden`, `authoring:check`, `learn:check`, `roleplay:check`, `typecheck:scripts`, `typecheck:server`, and the three-suite test story: `docs/guides/development.md`.

## Known Traps

Repo-wide traps are below. **Area-specific traps live in `.claude/rules/`** and load automatically when you open a file matching that rule's `paths:`. If a task touches an area from outside its folder (e.g. adding a `track()` call or a new recorder from a screen), read the matching rule file before you start.

| Area | Rule file |
|---|---|
| Launch scope, nav, keyboard/Back, code splitting, offline/PWA | `app-shell.md` |
| Design System v2 (tokens, fonts, motion, colour) | `design-system.md` |
| Sign-in, onboarding, guest AI access, under-13 consent | `onboarding-auth-consent.md` |
| Sentry + PostHog (`captureError`, `track()`) | `telemetry.md` |
| Usage limits, owner exemption, Premium, `ai_quota_limits` | `quotas-and-billing.md` |
| No-XP games (Rapid Fire, Rebuilder, Dictée, Verb Gym, Answer Builder, Word Drop, Boss Battles, Emoji Master) | `games.md` |
| Sound effects, recorded voices/TTS, playback, `useRecording` | `sound-voice-recording.md` |
| Learn engine, review pool, prompt tiers, demands, transcription, marking levels | `learn.md` |
| Learn feedback screens, coach-voice filter, Second take, notebook | `learn-feedback.md` |
| Pronunciation Lab, exam pronunciation, Azure metering | `pronunciation.md` |
| Exam Sim/Coached runtime, results UI, role-play drill, question bank | `exam.md` |
| Scored-pipeline boundaries: judge prompt, batch ASR, examiner prompts, exam report | `exam-scoring-and-feedback.md` (+ `src/domain/igcse/CLAUDE.md`) |
| Home coach, My Plan, week plan, outcome log, learner model | `coach-and-learner-model.md` |
| Profiles/leaderboard, cloud restore, speaking log, fluency trainer | `data-sync.md` |
| Parent view, teacher dashboard, homework | `parents-and-teachers.md` |
| Notifications and weekly emails | `retention-notifications.md` |
| Public SEO pages | `public-seo-pages.md` |
| Daily Challenge, leagues, XP caps | `daily-challenge-and-leagues.md` |
| Classe Live (live class quiz, `/live`, `/teach/live`) | `classe-live.md` |
| Daily News Flash | `daily-news.md` |
| Share cards | `share-cards.md` |
| Junior track | `junior.md` |
| IB DP French B (themes, papers, individual oral, editions) | `ibdp.md` |


- **"Feedback restructure" (Phase 2.5) was never implemented.** No flag, no code. If older docs or discussion reference it, treat that as describing work that doesn't exist in this codebase.
- **Don't confuse `backend/data/igcse/*.json` (question-bank content) with `src/domain/igcse/` (scoring engine code).** The former is validated by `npm run authoring:check`; the latter is the actual rubric/evidence/judgement/guardrail pipeline and lives in this repo, not `backend/`.
- **The canonical XP formula is `src/domain/xp.ts`'s `computeXPGain`**, not `progressionService.ts` (which calls it). Similarly, the canonical color-to-score mapping is `src/domain/scoring.ts`. Both have been duplicated informally elsewhere in the past — if you find a second implementation, that's drift, not a second source of truth.
- **`src/services/supabase/` is not dead code.** Auth, sync, social, shop, league, and duel features are all wired through Supabase — check for existing usage before assuming a feature needs new plumbing.
- **Only the Node engine scores Cambridge attempts.** `backend/evaluator_service.py` is a legacy, unreached second scorer; the third (`/api/feedback/igcse`) was deleted in Phase 3 Batch C. See `docs/decisions/0003-node-engine-is-the-authoritative-scorer.md`.
- **Frontend CI (`.github/workflows/ci.yml`) needs the `backend/` repo.** It checks out the public `RXcodeWalker/french-coach-backend` into `backend/` (same-named branch, else `main`), then runs `typecheck`, `typecheck:server`, `lint`, the full `npm test`, `authoring:check` and `authoring:parity`; a separate `e2e-quick` job runs the Playwright scenario test (`npm run e2e:quick`) and `e2e-nightly.yml` runs the full `e2e:exam` suite nightly — a UI change that breaks an e2e selector shows up there — tests like `feedbackContractFixtures` read `backend/` files, so the full suite only passes with it present. Locally, `backend/` may be a symlink to the sibling clone (`ln -s ../french-coach-backend backend`, kept out of git via `.git/info/exclude`).
- **A learner-facing "day" is the learner's local calendar day (owner, 2026-11-04): `src/lib/localDay.ts`.** Streaks (`analyticsService`, `sessionSync`'s `streakFromSessions`), daily stats, Home's today count, the coach's daily plan and Progress's day grid all key on it — never `toISOString().slice(0, 10)` for a learner's day (UTC midnight is 05:30 in India). Server-counted days are fixed, never the device's clock: the AI usage limits and the exam's 7 days reset at **midnight India time** (owner, 2026-11-06 — `consume_ai_quota`/`release_ai_quota_grant` stamp `grant_date` in `Asia/Kolkata`, backend migration `20261106090000`, applied to production 2026-11-06; backend `main.py`'s `QUOTA_TZ` and `server/examAllowance.ts` must match it), and the shared Daily Challenge stays per UTC day. `updateStreak` treats a stored `lastDate` ahead of today as already counted (pre-switch UTC values west of UTC).
