---
paths:
  - "src/domain/ibdp/**"
  - "scripts/ibdp/**"
  - "docs/systems/ibdp-french-b.md"
---

# IB DP French B

Known traps for this area. Keep entries to invariants and traps — history belongs in `verification-log.md` or the spec.

- **IB DP French B is a second, separately sourced programme, not a mode of the 0520 engine (ADR 0019, spec `docs/systems/ibdp-french-b.md`, `ibdp §N`).** Its foundation is `src/domain/ibdp/`: pure data and helpers that import nothing outside the folder, and that `src/domain/igcse/`, `scripts/scoring/` and `server/` never import (`src/domain/ibdp/__tests__/isolation.test.ts`). No shared rubric type or `ExamBoard` parameter — a screen serving both programmes branches and calls each module. Future IB features (`src/features/ibdp/`, screens, prompts) may import the foundation but nothing from the 0520 scored pipeline, and IB activity never feeds 0520 aggregates.
- **Every IB value cites the LB2020 guide by printed page, another IB document via `doc(...)`, or an `unsourced.ts` entry; inside an `exact`-sourced object every string is verbatim** (except `id`, `level`, `app*` keys). `npm run ibdp:verify-guide -- <guide.pdf outside the repo>` checks every quote on its cited page; `__tests__/sources.test.ts` freezes the unsourced list; `structure.test.ts` pins weights, marks, timings and band contiguity. Module working rules: `src/domain/ibdp/CLAUDE.md`.
- **Editions are keyed by the learner's exam session, not today's date.** LB2020 (sourced) runs to November 2028; LB2029 (first assessment May 2029) is announced only, and `sourcedEditionForSession` returns `null` for it — never fall back to 2020 rubrics for a 2029+ candidate.
- **An IB grade (1–7) appears only as a past-session range** (`pastGradeRange` over `gradeBoundaries.ts`, naming the sittings), never as "your grade" or a prediction (ADR 0019 amendment); no AI-emitted criterion mark without its own ADR and calibration (ADR 0019 rule 6). Topics and possible questions are not prescribed (only the five themes are); the text-type table is not "the Paper 1 list". The guide, IB papers, markschemes and teacher support material are never committed. The IB's French B exam papers and markschemes are licensed against use by app developers: take format facts only, cited `doc(..., 'paraphrase')` (`sources.test.ts` forbids `exact` citations of them), and never reproduce or adapt a passage, question, answer or transcript.
- **The IB programme choice is local learner state, never synced** (`AppState.examProgramme` + `ibdpProfile`, `src/features/ibdp/profile.ts`; like `learnerTrack`). `isIbLearner(state)` (exam track AND `examProgramme === 'ibdp'`) is the one test for "this learner is on IB": it swaps the Exam tab, the `g e` shortcut and Home's exam entry to `/ib` and turns the app tour off; Junior still wins. Readiness goes only through `ibdpReadiness` → `sourcedEditionForSession`: a not-covered or passed session shows its notice and nothing from the LB2020 data. Onboarding saves `'ibdp'` only on the IB Continue, and the Cambridge completion paths reset it (`Onboarding.ib.test.tsx`).
