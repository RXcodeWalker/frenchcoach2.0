# Documentation map

Depth 2. Four live categories, one archive.

| Directory | Answers | Does NOT hold | Change rate | Authoritative for |
|---|---|---|---|---|
| `systems/` | "How does this fit together, and what must it do?" | Catalogues; anything one file's header already says | Rarely | **Intended behavior + rationale.** Not "what the code does today" |
| `guides/` | "How do I do X correctly?" | Rationale (→ systems); one-off notes | On process change | The procedure |
| `decisions/` | "Why is it this way; what was rejected?" | Implementation detail; status | Append-only, never edited | The decision |
| `archive/` | "What did we used to think?" | Anything current | Frozen | **Nothing** |

## Current documents

- `systems/shop-economy.md` — the shop/economy specification (promoted from `shop-plan.md`; §-numbered, cited by ~221 code sites — do not renumber)
- `systems/learn-adaptive-difficulty.md` — the adaptive-difficulty specification (promoted from `learn-adaptive-difficulty-plan.md`; §-numbered, do not renumber)
- `systems/topology.md` — the three runtime surfaces, deploy wiring, env vars, known unknowns
- `systems/assessment-engine.md` — the three-layer scoring pipeline and the three-scorer situation
- `systems/data-model.md` — the Supabase privilege rule, economy invariant, session-binding pattern, and gotchas (not a table/RPC catalogue)
- `systems/child-safety-consent.md` — the three-concept consent separation, the guardian_consents/age_band data model, the RPC contracts, and client enforcement (Phase 1.6 Part C)
- `systems/exam-conduct-0520.md` — the Cambridge 0520/03 examiner conduct rules and the Exam Sim / Coached mode split (§-numbered, cited as `exam-conduct §N` — do not renumber)
- `systems/exam-pronunciation.md` — opt-in, feedback-only exam pronunciation analysis: fairness rules, the evidence table and route, metering, privacy, and the release gate (closed until calibration passes)
- `systems/junior-track.md` — the Junior track (Grades 4–7, A1): mark-free spoken missions with Léo, deterministic answer matching, scaffold ladder, sticker rewards, playtest gate (§-numbered, cited as `junior-track §N` — do not renumber)
- `systems/learn-marking-levels.md` — the Learn marking-level specification: the six CEFR ladders, which apply per question, Exam standard, verdicts-to-score arithmetic, how scores flow into the app (specification only until the test protocol passes; §-numbered, cited as `learn-marking §N` — do not renumber)
- `systems/teacher-dashboard.md` — classes, the teacher area, homework and its allowance, teacher marks, the Monday email; access model is ADR 0015 (§-numbered, cited as `teacher-dashboard.md §N` — do not renumber)
- `systems/payments.md` — Premium subscriptions through Stripe or Razorpay: what Premium raises, how the webhook mirror and quota RPC fit together, the owner's one-time Stripe setup (§-numbered)
- `systems/retention-notifications.md` — the retention loop: the learner snapshot, the one-a-day specific nudge (what, when, priority), the weekly learner/parent progress email, unsubscribe and open tracking (§-numbered, do not renumber)
- `systems/learner-model.md` — the one per-skill learner model: the closed skill registry, the decayed Beta estimator, evidence sources and weights, AppState slice + `skill_model` sync, readers and their flags (ADR 0016; §-numbered, cited as `learner-model §N` — do not renumber)
- `systems/daily-news.md` — Daily News Flash: the hand-written three-level story bank and its lint, date rotation, the Listen → Check → Report → Review flow, deterministic fact matching, XP once per edition-day, streak and archive (§-numbered, cited as `daily-news §N` — do not renumber)
- `systems/question-detective.md` — Question Detective: the eight tools, tap/type/say ladder, mix-ups, Ask it, case files (§-numbered, cited as `question-detective §N` — do not renumber)
- `systems/verb-gym.md` — Verb Gym: the in-house conjugation engine (56 models, 546 verbs, 15 forms), the three ways to answer (type, say, hear), the endless drill, "my slips", the verb tables and the tense guide; no XP, no server, no outside data (§-numbered, cited as `verb-gym §N` — do not renumber)
- `systems/answer-builder.md` — Answer Builder: build an answer from five parts (opinion, reason, example, a second time frame, a linking word), then say it; the hand-written bank and its writing rules, the seeded engine, the captions matcher; counts structures and never a mark; no XP, no server (§-numbered, cited as `answer-builder §N` — do not renumber)
- `systems/fluency-trainer.md` — the fluency view over Learn's speaking log and the 4-3-2 (60/45/30 s) drill: flow, never a mark; UNVALIDATED change cut-offs; drills local-only (§-numbered, cited as `fluency-trainer §N` — do not renumber)
- `systems/public-seo-pages.md` — the crawlable IGCSE topic pages (model answers) and role-play examples under `/igcse-french-speaking/`: allowed content sources, routing, prerender/sitemap, the free-tier call to action (§-numbered, cited as `public-seo-pages §N` — do not renumber)
- `systems/classe-live.md` — Classe Live, the live class quiz: phones join at `/live` with a code (no account), any signed-in account hosts; server-run game, Realtime nudges, say-it marking, the report (§-numbered, cited as `classe-live §N` — do not renumber)
- `systems/daily-challenge-and-leagues.md` — the server-marked Daily Challenge, lazily-joined weekly leagues and the XP ledger's per-source caps (§-numbered, cited as `daily-challenge-and-leagues §N` — do not renumber)
- `systems/achievements.md` — the achievement set and its design rules: honest, reachable, ids permanent
- `systems/parent-view.md` — the shared read-only parent dashboard and the weekly parent email's link to it
- `systems/ibdp-french-b.md` — IB DP French B (Language B SL/HL): the course, guide editions keyed by exam session, themes, text types, Paper 1, Paper 2, the individual oral and its conduct rules, marking principles, honesty rules, the mode map and open questions; foundation in `src/domain/ibdp/` (ADR 0019; §-numbered, cited as `ibdp §N` — do not renumber)
- `systems/my-plan.md` — My Plan (`/plan`): the path to the exam that replaced the Roadmap, Mastery Journey and Fluency Heatmap stubs; a reader of the coach brain, week plan, learner model and outcome log
- `guides/content-authoring.md` — content-authoring rules for the question bank
- `guides/review/` — generated G2 review sheet (`0520-g2-review.md`) and its English glosses source; regenerate, never hand-edit
- `guides/corpus-matrix.md` — corpus coverage rules
- `guides/learn-demands.md` — Learn demand-tagging rules
- `guides/learn-marking-test-protocol.md` — the pre-registered 22-answer test set rules, stages, budget and pass gates G1–G14 for the Learn marking ladder
- `guides/development.md` — commands, the three test suites, the Assessment-Engine change procedure
- `decisions/0001-cambridge-0520-only.md` through `0020-ib-criterion-marks-are-gated-on-calibration.md` — ADRs (`0014` is Premium, `0016` the learner model, `0017` is why Verb Gym's verb data is written here and no GPL/CC BY-SA table is imported, `0018` on-device voice visuals, `0019` IB DP French B as a second programme, `0020` the IB marking pipeline and its calibration gate on criterion marks)
- `archive/` — historical documents; see `archive/README.md`

## Authority model

Not a ranked list — a routing table by question type, plus explicit conflict procedures.

### Which artifact answers which question

| Question | Authority | Notes |
|---|---|---|
| **What does the system do right now?** | The running code | Tests *evidence* this; they do not define it. |
| **What is it supposed to do?** | `docs/decisions/` (constraints) and `docs/systems/` (specs) | Where a spec and an ADR conflict, the ADR wins — it is the narrower, deliberate decision. |
| **What are the security / data-access rules?** | The deployed Supabase schema; `backend/supabase/migrations/` is its only in-repo record, read in date order; `backend/supabase/tests/*.test.mjs` is the executable spec of RPC contracts | `data-model.md` explains the model; it is never the source for a specific policy or grant. |
| **What are the IB DP French B criteria and assessment values?** | The IB *Language B guide* (first assessment 2020), as transcribed in `src/domain/ibdp/` with `guide(page)` citations and checked by `npm run ibdp:verify-guide` | Anything not in the guide is listed in `src/domain/ibdp/unsourced.ts`. Never a revision site. |
| **What are the Cambridge rubric values?** | The official Cambridge Teacher/Examiner Notes booklet, as transcribed in `src/domain/igcse/rubric.ts` with `exactSource(...)` citations | Any number lacking a source is `UNVALIDATED` by definition. No other file — in any language — is a rubric source. |
| **What routes / feature states / storage keys exist?** | `src/config/routes.ts`, `src/config/featureFlags.ts`, `src/services/persistence/storage.ts` | Machine-enforced. Docs link to them, never restate them. |
| **What are the content-authoring rules?** | `docs/guides/*` and their checkers | If guide and checker disagree, the checker is a bug — file it, don't route around it. |
| **What was actually verified, and when?** | `verification-log.md` | Records history. Never evidence that something is *currently* true. |
| **What did we used to think?** | `docs/archive/` | Authoritative for **nothing**. |

### Conflict procedures — the operational part

1. **Code contradicts an ADR or a spec → that is a defect, not documentation drift.** Do not silently update the doc to match the code. Report it and ask.
2. **A test contradicts a spec or ADR → the test is wrong.** A passing test proves the code does X; it never proves X is correct. Golden-transcript tests are the one qualified case: a change in their *shape* is a signal you changed behavior — investigate before updating.
3. **A doc contradicts the code on current behavior → the doc is wrong.** Fix the doc in the same session.
4. **Two docs disagree → the more specific and more recent wins**, and one of them must then be corrected. Live docs never disagree for long; if they do, that is the bug.
5. **Anything in `docs/archive/` disagrees with anything → the archive loses, always**, without investigation.
6. **The authority is missing entirely → ask.** Do not reconstruct it from git history of deleted documents.

### Two rules that keep docs from rotting

- **Docs link; they do not restate.** A value appearing in both a doc and the code is a future contradiction. Cite **stable anchors** — file paths, exported symbol names, config keys, npm script names, migration filenames — **not line numbers**, which move on every edit.
- **Prefer executable enforcement where a rule is deterministic and machine-verifiable** (`authoring:check`, `learn:check`, `score:golden`, the eslint import boundaries). Do **not** invent a checker to justify a document's existence; procedure docs like `guides/development.md` legitimately have none.

## Citation decoder

Some source comments cite design documents that no longer exist (`docs/architecture/NN-*.md`,
`roadmap.md`, `S0`–`S17`) or were never committed (`i-*.md`, "the overhaul plan"). Where the rule
mattered it has been restated inline or captured in `docs/decisions/`. Any remaining such citation
is **historical**: it records that a decision was made, not what it was. Do not reconstruct these
documents, including from git history — use the code, its tests, and `docs/decisions/`; if the
rationale isn't there, ask.

**Exception:** a bare `docs §N` in `src/domain/learn/**` refers to `docs/systems/learn-adaptive-difficulty.md`.
A bare `Shop plan §N` (or `docs §N` in shop/economy code) refers to `docs/systems/shop-economy.md`.
Both are live specs, not dead citations — do not "repair" them.
