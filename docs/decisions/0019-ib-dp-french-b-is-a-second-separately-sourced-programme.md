# 0019 — IB DP French B is a second, separately sourced programme

Date: 2026-12-02
Status: Accepted (owner directive, 2026-12-02)

## Decision

The product adds a second exam programme: **IB Diploma Programme French B** (Language B, SL and
HL). This amends the scope of ADR 0001 ("Cambridge IGCSE French (0520) only") without weakening
its reasoning:

1. **Two concrete programmes, no abstraction.** The 0520 Assessment Engine (`src/domain/igcse/`)
   stays 0520-only, exactly as ADR 0001 says. IB DP French B lives in its own module,
   `src/domain/ibdp/`. There is still no `ExamBoard` interface, no shared rubric type, no generic
   rubric engine and no code path that takes "a board" as a parameter. A screen that serves both
   programmes branches on the programme and calls two different modules.
2. **One-way isolation, both directions.** `src/domain/ibdp/` imports nothing outside itself (not
   even transitively), and nothing under `src/domain/igcse/`, `scripts/scoring/` or `server/` imports
   it. Enforced by `src/domain/ibdp/__tests__/isolation.test.ts`. Sharing a helper means copying it
   into `src/domain/ibdp/` (the Junior precedent, ADR 0012).
3. **Every IB number and descriptor is sourced to the IB guide by page**, with the same
   discipline as `rubric.ts`: a `guide(page)` citation (`exact` = verbatim, `paraphrase`, or
   `inferred`), or a pointer to an entry in `src/domain/ibdp/unsourced.ts` that says what would
   resolve it. Nothing is guessed. Verbatim quotes are checked against a local copy of the guide by
   `npm run ibdp:verify-guide -- <path-to-guide.pdf>`; the guide itself is never committed.
4. **Guide editions are keyed by exam session.** The current guide (*Language B guide*, first
   assessment 2020, published February 2018, updated May 2019) is edition `LB2020`. A revised
   course is reported for first assessment in May 2029 (edition `LB2029`, not yet sourced). The
   module resolves a learner's exam session to an edition and serves rubric data only for a
   sourced edition — it never silently falls back from 2029 to 2020.
5. **No IB grade (1–7) is shown** until per-session grade boundaries are sourced. The app may show
   marks per criterion against each criterion's maximum; converting them to a grade needs
   boundaries the guide does not contain.
6. **Any feature that emits an IB criterion mark from AI judgement is its own decision** (a new
   ADR before it ships), stating its pipeline and its calibration evidence. ADR 0002's three-layer
   pattern is the default starting point, not an automatic consequence of this record.

## Why

The owner wants an IB DP French B section with IB-specific modes and exercises
(2026-12-02). ADR 0001 rejected a board-agnostic engine because it would genericise sourced values
and destroy traceability; that argument holds just as strongly for the IB, whose criteria, mark
ranges, components and oral format share almost nothing with 0520 Paper 3. Two separate, concrete,
separately sourced modules keep both rubrics traceable to their own documents. A shared abstraction
would have to paper over real differences (30-mark criteria-based oral with a stimulus vs. a
role play plus two topic conversations; a writing paper and a receptive-skills paper that 0520
Paper 3 has no counterpart for) and would invite the first IB feature to bend the 0520 engine.

Edition keying is required, not speculative: the revised Language B course is reported to launch
in February 2027 for first assessment in May 2029, so learners who start the Diploma in August 2027
sit a different guide from learners sitting in 2027 and 2028.

## Consequences

- ADR 0001 stays in force for `src/domain/igcse/`, `scripts/scoring/` and `server/`. Its sentence
  "If a future syllabus or exam board is proposed, that is a new decision superseding this one"
  is satisfied by this record for IB DP French B only. A third programme (e.g. IB French ab initio,
  A-Level) is another new decision.
- Root `CLAUDE.md` Core Architectural Rule #1 is reworded to say "two programmes, no
  abstraction"; `.claude/rules/ibdp.md` and `src/domain/ibdp/CLAUDE.md` carry the working rules.
- The specification is `docs/systems/ibdp-french-b.md` (cited as `ibdp §N`).
- IB descriptors are quoted verbatim in the repository for marking fidelity, as 0520's are
  (`canonical.ts`). IB exam papers, specimen papers, markschemes, teacher support material and the
  guide itself are never committed; IB-style practice content is original (the ADR 0008 stance).
- The app is not affiliated with or endorsed by the IB; product copy must not imply it is.

## Amendment — 2026-12-02: grades as a past-session range

Rule 5 ("no IB grade until boundaries are sourced") is narrowed, not dropped. The IB's coordinator
grade-boundary tables for 11 French B sittings (May 2024 SL; May 2025 SL and HL; November 2025) are now
in `src/domain/ibdp/gradeBoundaries.ts`, read from third-party mirrors of the IB documents and
cross-checked by script. Because boundaries move by session and timezone, the app may show a grade
**only as the range a mark earned across those past sittings, naming them** (`pastGradeRange`), and
never as "your grade" or a prediction. Rule 6 still applies first: a range is shown only for a mark the
app is allowed to show (a sourced objective mark, or an AI criterion mark that has passed its own ADR
and calibration).
