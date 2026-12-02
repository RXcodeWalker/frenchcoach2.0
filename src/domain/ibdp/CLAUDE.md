# CLAUDE.md — src/domain/ibdp/

The sourced foundation for **IB DP French B** (Language B, SL and HL). Why it exists and why it is
separate from the 0520 engine: ADR 0019. What it specifies and what to build on it:
`docs/systems/ibdp-french-b.md` (`ibdp §N`). This file adds only the working rules.

- **Pure data and pure helpers.** No React, services, storage, network or packages. Nothing here
  imports anything outside this folder, and `src/domain/igcse/`, `scripts/scoring/` and `server/`
  never import this folder (`__tests__/isolation.test.ts`). Need a helper from elsewhere? Copy it in.
- **No `ExamBoard` abstraction.** Don't make 0520 and IB share a rubric type or a "board"
  parameter (ADR 0001, 0019). Screens branch on the programme and call each module directly.
- **Every value is sourced.** Use `guide(page)` (verbatim), `guideParaphrase` / `guideInferred`, or
  `unsourced(id)` with an entry in `unsourced.ts`. Page numbers are the guide's **printed** pages.
  Never type an IB number or descriptor from memory or from a revision site.
- **Inside an object whose `source` is `guide(...)`, every string is verbatim** — except `id`
  `level` and keys starting with `app` (app-authored labels). Adding a non-quote string to
  such an object? Name its key `app…` or move it out. After any change to quoted text, run
  `npm run ibdp:verify-guide -- <guide.pdf outside the repo>` and log the result in
  `verification-log.md`. A new data file must be added to `exactQuotes.ts`'s `DATA_MODULES`.
- **Exact means exact.** The SL and HL descriptors differ by a comma in places (Paper 1 HL A 4–6
  "appropriate to the task and varied" vs oral HL A 4–6 "appropriate to the task, and varied").
  Don't "tidy" wording, spelling (`fulfill`, `analyse`) or punctuation.
- **Editions are keyed by exam session** (`editions.ts`). LB2020 is sourced; LB2029 (first
  assessment May 2029) is announced only. Never serve LB2020 rubric data to a 2029+ candidate as
  if it were theirs — `sourcedEditionForSession` returns `null` for them. Adding LB2029 = transcribe
  the new guide into edition-tagged data, flip its status, extend the tests.
- **Grades only as a past-session range** (`pastGradeRange`, ADR 0019 amendment): never "your
  grade" or "predicted grade". New sessions' boundaries go into `gradeBoundaries.ts` from the IB
  coordinator table, by script, never typed from a revision site.
- **The guide edition is the August 2021 update.** Verify against that copy; the May 2019 copy lacks
  the SL cultural-link lines (p.44). `REPORTED_EXAMINER_NOTES` are unverified hints, never mark rules.
- **Resolving an `unsourced.ts` item** = replace its uses with a citation, delete the entry, update
  the frozen id list in `__tests__/sources.test.ts`. Adding one is the same deliberate change.
- **Other IB documents** are cited with `doc(id, pdfPage)` and registered in `IB_DOCUMENTS`; check
  their quotes with `--doc <id>=<pdf>` on the verify command. IB exam papers and markschemes carry a
  licence naming app developers: cite them `paraphrase` only, for format facts, never content.
- **Never commit** the guide, IB papers, specimen papers, markschemes or teacher support material,
  to either repository.
