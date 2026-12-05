# 0020 — IB criterion marks are gated on calibration

Date: 2026-12-03
Status: Accepted (owner decision, 2026-12-03); the calibration thresholds below are **proposed — owner to confirm**

## Decision

IB DP French B practice feedback is marked against the IB criteria, but **no numeric criterion mark
reaches a learner until a calibration record shows the marker agrees with IB-marked samples.** This
is the decision ADR 0019 rule 6 and `ibdp §8` require before any AI judgement emits an IB criterion
mark, and it settles `ibdp §12.5` (marks policy) except for the thresholds, which the owner confirms.

1. **The pipeline is ADR 0002's three layers applied to IB criteria, never collapsed.** First users:
   the oral Part 3 drill (backend `routers/ibdp_oral.py`, `POST /api/ibdp/oral/feedback`).
   - **Evidence (deterministic):** from the transcript only — candidate word count, candidate and
     examiner turn counts, words per candidate turn, the share of the candidate's recognisable
     function words that are French rather than English, the session duration, and the themes covered.
   - **Judgement (constrained LLM):** one call that picks **one band per criterion** by best fit, given
     the learner's level's descriptors verbatim with `MARKING_METHOD`, `BEST_FIT_RULES` and
     `FLUENCY_DEFINITION`. Every band must cite verbatim candidate evidence; quotes that are not in a
     candidate turn (or are under three words) are dropped in code. It also records where the work
     sits within the band — `upper` (close to the band above), `lower` (close to the band below) or
     `middle` (squarely within it). It never sees or proposes a mark range.
   - **Guardrails (deterministic):** only sourced rules or rules labelled as app rules in code. Too
     little candidate speech yields `insufficient_evidence`, not a band (app rule, no model call and no
     charge). Every band, band 0 included, needs at least one surviving verbatim quote, otherwise the
     criterion is `insufficient_evidence`. Band 0 is given only through its own sourced descriptor ("The
     work does not reach a standard described by the descriptors below."), never as a stand-in for
     "could not judge". When every criterion ends `insufficient_evidence`, the charge is given back.
   - **Output:** a `band_key` per criterion (`<component>.<level>.<criterion>.<bandIndex>`, e.g.
     `oral.SL.A.2`). The client renders that band's quoted descriptor, never its mark range.
2. **Descriptors reach the backend only as a generated export** of `src/domain/ibdp`
   (`npm run ibdp:export-criteria` → `backend/data/ibdp/criteria.LB2020.json`, parity test
   `scripts/ibdp/__tests__/criteriaExport.test.ts`). No descriptor is typed in Python.
3. **The marks gate.** The backend returns `marks: null` unless **both** the environment flag
   `IBDP_CRITERION_MARKS` is on (default off) **and** a calibration record for that component is
   committed (oral Part 3: backend `data/ibdp/calibration/oral_part3.json`, absent today) with
   `passed: true` and `owner_approved: true`. The flag alone does nothing. A released mark follows the
   guide's within-band rule (pp.41–42): `upper` takes the band's highest mark, `lower` its lowest, and
   `middle` the middle mark of a three-mark band (the lower mark of a two-mark band). The judgement
   records the placement from the start so calibration can measure it.
4. **Calibration thresholds — proposed, owner to confirm.** A component may be switched on when, on
   at least **30 IB-marked samples** for that component and level (teacher-support IO samples or other
   recordings whose marks were given or moderated by the IB), for **every criterion**:
   - exact-band agreement **≥ 70 %**,
   - within-one-band agreement **≥ 95 %**, and
   - no sample more than one band away on criterion A.

   The calibration set is used only to measure, never to tune: any prompt or guardrail tuning uses a
   separate set, and the record names both sets so they can be checked as disjoint (root `CLAUDE.md`
   rule 5). A change to the judgement prompt, the guardrails, the model or the guide edition voids the
   record until it is re-run.
5. **Part 3 alone is a partial reading.** The real individual oral is marked over all three parts
   together (criteria A, B2 and C span the whole conversation; B1 is the presentation). A Part 3 drill
   judges A, B2 and C on five or six minutes of one part, and from a transcript only — it cannot hear
   pronunciation or intonation, which criterion A includes. Every response says so (`scope_note`), and
   a Part 3 calibration record releases marks for the Part 3 drill only.
6. **Grades stay behind marks.** `pastGradeRange` (ADR 0019 amendment) is shown only for a mark the
   gate has released. With marks off there is no number to range.

## Why

The owner chose criterion marks over descriptor-only feedback (2026-12-03), but a number from an
uncalibrated model would read as a teacher's mark and invite exactly the confusion ADR 0005 avoids
for 0520 practice feedback. Building the full pipeline now — band per criterion, verbatim evidence,
guardrails, within-band placement — means calibration can run the production path unchanged the day
IB-marked samples are available (`ibdp §12.1`); keeping the number behind a flag and a committed
record means switching it on is a reviewable change, not an environment tweak.

Bands without numbers are still useful: the IB's descriptors are the learner's target, and the
quoted descriptor plus the candidate's own words is honest feedback a teacher would recognise.

## Consequences

- Until a record passes, IB practice feedback shows a band's descriptor text and evidence, never
  "x/12", "x/6", a total or a grade.
- A new IB component (Parts 1–2, the full oral, Paper 1) reuses this pipeline shape and needs its own
  calibration record before its marks are released.
- The calibration set, when it exists, is IB material: it is never committed to either repository;
  only its agreement statistics and identifiers are.
- If the owner changes the proposed thresholds, this record is amended (append-only), not edited.

## Amendment — 2026-12-04: the SL individual-oral simulator

The SL simulator (`ibdp §10` mode 2; backend `POST /api/ibdp/oral/feedback` with `part: "full"`)
marks a whole practice oral on **A, B1, B2 and C** (`ORAL_CRITERIA.SL`) with the same three layers
and the same gate. HL's oral (on a literary extract) is not covered yet: the route refuses it
(`level_not_supported`).

1. **A new component with its own record.** The full SL oral is component `oral_full_sl`; its marks
   are released only by `IBDP_CRITERION_MARKS` **and** a passed, owner-approved
   `data/ibdp/calibration/oral_full_sl.json` (absent today), calibrated on IB-marked full SL orals
   under rule 4's thresholds. An `oral_part3` record releases nothing here, and an `oral_full_sl`
   record releases nothing for the Part 3 drill.
2. **Two judgements, one charge.** Each Groq call stays under 8,000 tokens, so the judgement is split:
   **B1** is judged from the stimulus (its theme and the app's description of the image — the model
   never sees the image) and the presentation transcript alone, against B1's descriptors and the
   guide's presentation expectations (`PRESENTATION_EXPECTATIONS.SL`, p.44, quoted verbatim from the
   export); **A, B2 and C** are judged in a second call over the whole oral — A over the presentation
   and both discussions, B2 and C over Parts 2 and 3, and their quotes must sit in those parts. One
   quota grant covers both calls and is given back if either fails or nothing is banded. B1 needs at
   least 40 words of presentation (app rule), A/B2/C the Part 3 drill's minimum over Parts 2–3;
   below either, that side gets `insufficient_evidence` and no call.
3. **The cultural-link guardrail (sourced, guide p.44).** "Students who do not make clear links to the
   target culture(s) will not score full marks for Criterion B1." The B1 judgement reports
   `cultural_link: {present, quote}`; a link counts only when its quote survives the verbatim check
   (three words or more, inside the presentation). Without one, B1 may not sit at the top band's
   `upper` placement — it is moved to `middle`, so a released B1 mark can never be the maximum. While
   marks are off the learner sees the link's absence (`cultural_link.present: false`), not a number.
4. **Scope.** The simulator still judges transcripts: pronunciation and intonation (part of A) are not
   assessed, and each criterion carries a `part_scope` note saying which parts it read.

## Amendment — 2026-12-04 (HL)

The HL simulator (`ibdp §10` mode 3) marks a whole practice HL oral on **A, B1, B2 and C**
(`ORAL_CRITERIA.HL`) through the same route (`part: "full"`, `level: "HL"`), the same three layers,
the same split into two judge calls under one `ibdp_oral_sim_feedback` grant and the same gate. The
earlier amendment's "HL … is not covered yet" no longer holds.

1. **Its own component.** The full HL oral is component `oral_full_hl`: marks only with
   `IBDP_CRITERION_MARKS` **and** a passed, owner-approved `data/ibdp/calibration/oral_full_hl.json`
   (absent today), calibrated on IB-marked full HL orals under rule 4. An `oral_full_sl` or
   `oral_part3` record releases nothing at HL, and an `oral_full_hl` record nothing elsewhere.
2. **Extracts are the learner's and are not stored.** The IB sets no list of works and most set works
   are in copyright (`ibdp §11`), so the learner pastes extracts from their own two works; the app ships
   only public-domain demo extracts. An extract (title ≤ 120, author ≤ 80, text ≤ 3,000 characters) travels
   inside the turn or feedback request that needs it, is fenced as data in the prompt, and is never stored
   server-side. The stimulus is SL's material and the extract HL's: each is refused (422) at the other level.
3. **B1 at HL is judged from the extract and the presentation**, against the HL B1 descriptors (p.55)
   and, quoted verbatim from the export, the HL Part 1 description (`ORAL_FORMAT.HL`, p.50), the HL
   presentation expectations (`PRESENTATION_EXPECTATIONS.HL`, p.52) and `LITERATURE_HL`'s "literary
   criticism is not an objective" and "a stimulus for ideas" (pp.22–23). Evidence must sit in the
   presentation; a sentence of the extract the candidate did not say is not evidence. A, B2 and C use
   the HL descriptors (A's differ from SL's); B2 and C still read Parts 2–3 only.
4. **No cultural-link guardrail at HL.** Guide p.44's sentence ("Students who do not make clear links to
   the target culture(s) will not score full marks for Criterion B1.") belongs to the SL presentation
   expectations only: `PRESENTATION_EXPECTATIONS.SL` (cited p.44) carries it as `culturalLinks`, while
   `PRESENTATION_EXPECTATIONS.HL` (cited p.52) has no such line, and the HL B1 descriptors (p.55) do not
   mention the target culture(s). So HL B1 has no cap of that kind and the response's `cultural_link` is
   `null`.
5. **Each call stays under 8,000 tokens** at the conservative 3.5 characters a token with every line
   counted as sent; the HL B1 call carries the whole extract and the whole presentation without a cut
   (backend `tests/test_ibdp_oral_hl.py` pins the worst cases).

## Amendment — 2026-12-05 (Paper 1)

The Paper 1 writing studio (`ibdp §5`, `§10` mode 4; backend `POST /api/ibdp/writing/feedback`, quota
`ibdp_paper1_feedback`) judges one typed practice response on **A, B and C** (`PAPER1_CRITERIA`) with the
same three layers and the same gate.

1. **Its own components.** Paper 1 is component `paper1_sl` at SL and `paper1_hl` at HL: marks only with
   `IBDP_CRITERION_MARKS` **and** a passed, owner-approved `data/ibdp/calibration/paper1_sl.json` or
   `paper1_hl.json` (absent today), calibrated on IB-marked Paper 1 scripts under rule 4. No oral record
   releases a Paper 1 mark, and a Paper 1 record releases nothing else.
2. **Task fit is reported first, and p.35 is quoted, not enforced.** The guide says "A response that
   ignores context, purpose and audience may receive marks of 0 for criteria B and C, even if the response
   has received a high mark for criterion A." (`PAPER1_CONTEXT_NOTE`, p.35). That "may" is not a rule a
   guardrail can apply, so no cap is derived from it: the note is quoted verbatim to the judges, and the
   response returns `task_fit` (context, purpose, audience, text type: `met`, `partly`, `missed` or
   `unclear`) before the criteria. A verdict counts only with a surviving verbatim quote (three words or
   more, inside the response); without one it is `unclear`. When a verified verdict says context, purpose
   or audience was `missed`, `context_note: true` tells the client to quote p.35 above the criteria.
3. **The word range is shown, never penalised.** The response's word count and the level's range
   (`ASSESSMENT.*.paper1.wordRange`) are evidence-layer facts; what happens outside the range is not stated
   by the guide (`wordRangeEnforcement` is unsourced, `examiner-instructions-2026`), so neither the judges
   nor the guardrails lower a band for it.
4. **Two judgements, one charge.** To keep each Groq call under 8,000 tokens (at the conservative 3.5
   characters a token, a 6,000-character response and HL descriptors), task fit and criterion C are one
   call and criteria A and B another; one grant covers both and is given back if either fails or nothing
   is banded. Below 60 words, or with a response mostly not in French, nothing is judged or charged (app
   rules). The task prompt and the response are fenced as data.
5. **A grant belongs to its content.** Every IB feedback grant (Paper 1 and the oral `/feedback` routes)
   is keyed on `request_id` plus a digest of the rest of the request: a retry replays its grant, while
   new text under a reused id is a new charge.

## Amendment 2026-12-05 — owner override: uncalibrated marks shown

The owner chose to show criterion marks now, before any calibration ("it's fine for now"). This does not
pretend the gate passed: no calibration record was written. Instead `IBDP_CRITERION_MARKS=uncalibrated`
releases marks with `marks_calibrated: false`, and the app labels every such total "Practice estimate — not
yet checked against IB-marked work, so it may be off by a band or more." No grade or `pastGradeRange` is
derived from them. The calibration path and thresholds above are unchanged; when a component passes
calibration, its marks show `marks_calibrated: true`. Reverting is unsetting the env var.
