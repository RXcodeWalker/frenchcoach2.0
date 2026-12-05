# IB DP French B

The specification for the app's **IB Diploma Programme French B** section (Language B, SL and HL):
what the course and its assessment are, which rules any IB feature must follow, and what to build on
the foundation. Why IB is a separate programme from Cambridge 0520: ADR 0019. This page is **§-numbered
and live — never renumber a section** (cite as `ibdp §N`).

**Status (2026-12-05): foundation, programme choice, the oral Part 3 drill, the SL and HL individual-oral simulators, the Paper 1 writing studio and Paper 2 listening practice.** The sourced data module `src/domain/ibdp/` is built and
tested; onboarding and Profile set the programme, level and exam session (`src/features/ibdp/`, `/ib` hub); mode 1, the Part 3 drill, is built (`/ib/part3`, backend `routers/ibdp_oral.py`, ADR 0020), and so are modes 2 and 3, the SL and HL simulators (`/ib/oral`; SL stimuli are open-licence Wikimedia Commons photos in `src/data/ibdp/stimuli.ts`; HL extracts are pasted by the learner, with public-domain demos in `src/data/ibdp/demoExtracts.ts`; ADR 0020 amendments 2026-12-04), and so is mode 4, the Paper 1 writing studio (`/ib/writing`, original task bank and text-type cards in `src/data/ibdp/`, backend `routers/ibdp_writing.py`, ADR 0020 amendment 2026-12-05), and so is the listening half of mode 6 (`/ib/listening`: original sets in `src/data/ibdp/listeningSets.ts` voiced by France, Québec, Belgian and Swiss Azure voices, checked by the deterministic `src/features/ibdp/paper2/checker.ts`, which implements `LISTENING_MARKING_RULES`; no AI call). Paper 2 reading and the text-type trainer (mode 5) are not built. Later modes are listed in §10. Every IB fact below
comes from the IB *Language B guide* (first assessment 2020, published February 2018, updated May
2019 and August 2021) by printed page, from another IB document listed in `IB_DOCUMENTS` (`sources.ts`) by PDF page,
or is listed in `src/domain/ibdp/unsourced.ts` with what would resolve it.
The code is authoritative for values; this page explains them and sets the rules.

## §1 What the course is

- **Language B** is the IB's language-acquisition course "for students with some previous
  experience of the target language" (guide p.6). One guide serves every language; French B is the
  French instance. (Ab initio, for beginners, is a different course and out of scope.)
- **SL and HL.** 150 and 240 recommended teaching hours (p.17). Both levels study the same five
  themes; HL adds **two literary works originally written in French** (p.22), and its Paper 1 tasks
  demand more complex language and higher-order thinking (p.36). What each level can do per skill area:
  `SKILLS_BY_LEVEL`.
- **Placement hint, not a rule:** an IB-commissioned study suggests learners at CEFR A2/B1 can
  comfortably take SL and B1/B2 HL (p.11) — `CEFR_PLACEMENT`. Useful for onboarding copy; never a gate.
- **Aims** (8) and **assessment objectives** (5): `AIMS`, `ASSESSMENT_OBJECTIVES`; which components
  test which objective: `OBJECTIVES_BY_COMPONENT` (pp.15–16).

## §2 Which guide applies — editions

A learner is placed by the **exam session** they will sit (May or November of a year), never by
today's date (`editionForSession`).

| Edition | Governs | Status |
|---|---|---|
| `LB2020` | May 2020 → November 2028 (end date inferred) | **Sourced**: transcribed with page citations |
| `LB2029` | May 2029 onward | **Announced, not transcribed.** The IB's "Language B updates" page (02 April 2026): launched February 2027, first teaching August 2027, first assessment May 2029; same five themes; "no changes to the assessment model or the assessed components"; only the second descriptor of the 5–6 band of oral criteria B2 and C is reworded |

Rules:

1. Rubric data is served only for a sourced edition. `sourcedEditionForSession` returns `null` for a
   2029+ candidate; a feature must then say its IB content is not ready for their session, not
   quietly show 2020 descriptors.
2. When the revised guide is published, transcribe it as edition-tagged data, verify it (§13), and
   flip `LB2029` to sourced. Learners starting the Diploma in August 2027 are on `LB2029`.
3. Onboarding must therefore ask for **level (SL/HL) and exam session (May/November + year)**.

## §3 Syllabus content

### §3.1 The five prescribed themes

Identities · Experiences · Human ingenuity · Social organization · Sharing the planet (`THEMES`,
pp.18–20). Each has a guiding principle, optional recommended topics (29 in all) and four possible
questions. The IB's own French — theme names, guiding principles and all 29 topic names — is in each
theme's `french` block, verbatim from the IB course overview *Aperçu du cours — Langue B* (p.2):
*Identités, Expériences, Ingéniosité humaine, Organisation sociale, Partage de la planète*. Use these
in French UI and on oral stimulus labels. In French, SL/HL are *NM/NS*, Paper 1/2 *Épreuve 1/2*, the
oral *examen oral individuel*, and the five concepts *destinataire, contexte, but, sens, variation*
(same overview).

### §3.2 Prescribed vs optional — say it right

The **themes are prescribed** and "must all be addressed equally"; the **topics and possible
questions are not prescribed** — "indicative content" (p.18). Product copy never calls a topic
"required" or "on the exam".

### §3.3 Conceptual understanding

Audience, context, purpose, meaning, variation (`CONCEPTS`, p.24), each with two stimulus questions.
The guide says these "are not questions for examination papers" — use them for teaching, not as mock
prompts. Paper 1 is where they are assessed (criterion C and `CONCEPTS_IN_PAPER1`).

### §3.4 Texts and text types

Three categories — **personal, professional, mass media** — each defined by its audience
relationship and register (`TEXT_CATEGORIES`, p.21), with example text types (p.22). The list is
"neither prescriptive nor exhaustive" (p.21), and a Paper 1 task offers text types "from among those
listed in the examination instructions" (p.29). So the list is **not** "the Paper 1 text types".
Blog and email appear in two categories: the category sets the register, not the label.

### §3.5 HL literature

Two complete works originally written in French (prose fiction or non-fiction, poetry, drama); no
translations, no simplified or "easy reader" versions; **literary criticism is not an objective** —
literature is "a stimulus for ideas to be explored, principally through oral assessment" (pp.22–23,
64; `LITERATURE_HL`). The learner's teacher chooses the works (p.23); the IB sets no list.

### §3.6 Command terms and glossary

Eleven command terms with their objectives (`COMMAND_TERMS`, p.62). Definitions of authentic text,
literary text/work, visual stimulus/text (`GLOSSARY`, pp.64–65) and fluency (`FLUENCY_DEFINITION`,
p.64: not native-likeness, not accuracy; "Pauses, rephrasing and repetition can all contribute to
fluency rather than detracting from it").

### §3.7 TOK links

Ten example discussion questions linking language and knowledge (`TOK_QUESTIONS`, p.8) — good
material for HL-style abstract discussion in oral Part 3.

## §4 Assessment at a glance

Values from `ASSESSMENT` (pinned by `__tests__/structure.test.ts`):

| Component | SL | HL | Weight | Marks |
|---|---|---|---|---|
| Paper 1 — writing (external) | 1 h 15, 250–400 words | 1 h 30, 450–600 words | 25% | 30 |
| Paper 2 — listening (external) | 45 min | 1 h | 25% | 25 |
| Paper 2 — reading (external) | 1 h | 1 h | 25% | 40 |
| Individual oral (internal, teacher-marked, IB-moderated) | visual stimulus, 15 min prep | literary extract (~300 words), 20 min prep | 25% | 30 |

No dictionaries or reference material in either paper (p.31). Factual knowledge of topics is not
tested (p.32).

## §5 Paper 1 — writing

- Three tasks, **each from a different theme**, with "a variety of audiences, contexts and purposes";
  the student answers one, in a text type chosen from those the task lists (pp.31, 36).
- Criteria (`PAPER1_CRITERIA`): **A Language** (12), **B Message** (12), **C Conceptual
  understanding** (6). HL criterion A is worded differently from SL at every band — always read the
  learner's level.
- "A response that ignores context, purpose and audience may receive marks of 0 for criteria B and
  C, even if the response has received a high mark for criterion A" (`PAPER1_CONTEXT_NOTE`, p.35).
  A writing coach must check task fulfilment and text-type fit before language polish.
- What happens outside the word range is **not stated** (`examiner-instructions-2026`): show the
  count and the range; never deduct marks for it.

## §6 Paper 2 — receptive skills

- Separate listening and reading sections; three audio and three written passages "drawn from all
  five themes"; **passages and answers are in French** (p.32).
- Marked with question-specific **markschemes**, not criteria (p.31).
- **Listening conduct** (`listeningConduct`, from the cover of the IB's May 2025 French B SL and HL
  papers): three audio texts; **4 minutes' reading before each text; each text played twice with a
  2-minute pause before the repeat**; 1 mark per question unless stated; notes allowed and not marked.
- **Listening item formats seen** (`LISTENING_ITEM_FORMATS`): short French answers; "who says what"
  (speaker 1 / speaker 2 / both); A–C multiple choice; choose the five true statements out of ten
  (one 5-mark item); and, at HL only, gap-fill with at most three words. One session's papers, so
  treat the mix as typical, not fixed.
- **Listening marking** (`LISTENING_MARKING_RULES`, May 2025 SL markscheme): same-meaning wording
  accepted; incomplete answers or answers with irrelevant/shifting extra information get no mark;
  spelling and grammar errors tolerated unless they change the meaning (gap-fill must fit
  grammatically); phonetically right French spelling accepted; only French words count.
- **Reading**: format not yet sourced (`paper2-reading-format`).
- **Licence:** those papers and markscheme forbid use by "app developers". The repository holds
  format facts only (paraphrased, never `exact`; a test enforces it) — never a passage, question,
  option, answer or transcript from them, and the PDFs are never committed.
- Texts reflect "linguistic variation and regional accents" (p.32): a listening bank must use
  francophone voices beyond metropolitan France.

## §7 Individual oral

The real oral is conducted and marked by the learner's own teacher and moderated by the IB from
audio (pp.29, 41). A simulator stands in for the teacher, so the teacher's duties are the simulator's
duties. Format (`ORAL_FORMAT`, pp.43, 50):

| Stage | SL | HL | Time |
|---|---|---|---|
| Supervised preparation | Shown **two visual stimuli from different themes**, each labelled in French with its theme; chooses one | Shown **two extracts (~300 words), one from each literary work**; chooses one | 15 / 20 min |
| Part 1 — Presentation | Describe the stimulus; relate it to the theme and francophone culture(s) | Present the extract; most of the time on its events, ideas and messages | 3–4 min |
| Part 2 — Follow-up discussion | On the theme of the stimulus, building on the presentation | On the extract, building on the presentation | 4–5 min |
| Part 3 — General discussion | **At least one additional theme** | One or more themes as a starting point | 5–6 min |

Total 12–15 minutes; moderators stop listening after 15. Rules a simulator must enforce:

1. **Preparation:** up to **10 bullet-point notes**, reference only, never read aloud; no other
   resources (pp.40, 44, 52 — `PREPARATION_RULES`). The presentation is the learner's own and
   spontaneous; pre-learned generic talks "will not score high marks" (p.44 —
   `PRESENTATION_EXPECTATIONS`). **SL must make clear links to francophone culture(s):** since the
   August 2021 update, students who don't "will not score full marks for Criterion B1" (p.44). An SL
   simulator should prompt for, and its feedback check, a concrete cultural link.
2. **Examiner conduct** (`EXAMINER_CONDUCT`, `DISCUSSION_QUESTION_PURPOSES`): signal each change of
   part with a phrase; don't interrupt the presentation unless guidance is needed; **interrupt at
   four minutes**; ask open-ended questions that clarify, extend, invite interpretation and evaluation,
   connect to the learner's other cultural experiences and the francophone world; adapt questions to
   the learner; **rephrase when they don't understand**; **never correct the learner and never
   dominate**; give time to answer; cover all three parts.
3. **Entirely in French** (p.41).
4. Criteria (`ORAL_CRITERIA`): **A Language** (12, includes pronunciation and intonation),
   **B1 Message** — visual stimulus (SL) or literary extract (HL) (6), **B2 Message — conversation**
   (6), **C Interactive skills — communication** (6). A and B1 differ by level.
5. Practising the format is legitimate: the final oral "must not be rehearsed", but its "procedures
   and characteristics … can, and should, be practised" (p.41). The app's SL stimuli are never the
   learner's real exam ones; HL extracts come from the learner's own set works, so the library tells
   them to practise with other passages, not the extract their teacher has chosen for the exam.

## §8 How marks are given

- Criterion-referenced, not norm-referenced (p.27); each criterion applied independently, best fit,
  whole marks only; upper/lower mark in a band by closeness to the band above/below; top bands "do
  not imply a faultless performance" (`MARKING_METHOD`, `BEST_FIT_RULES`, pp.27–28, 41–42). Any AI
  marker must follow these rules, per criterion, per level.
- **Grades only as a past-session range** (ADR 0019 amendment, 2026-12-02). Boundaries move every
  session and timezone. `gradeBoundaries.ts` holds the IB coordinator tables for 11 French B sittings
  (May 2024 SL; May 2025 SL and HL with all four components; November 2025 totals), read from
  third-party mirrors. The only permitted display is `pastGradeRange`: "in past sessions (May 2024–Nov
  2025, N sittings) this mark was a grade 5–6" — never "your grade" or "predicted grade", and only
  for a mark that itself may be shown (next point). The 0–100 total is `finalMark` (each component a
  quarter; formula inferred, `final-mark-formula`). Worth knowing: the oral's grade 7 began at 27/30
  in every sitting with component tables; the papers' boundaries are what move.
- **Examiner notes beyond the guide** (`REPORTED_EXAMINER_NOTES`): a secondary report quotes the IB
  Instructions for examiners 2026 — no penalty for writing outside the word range (but too short
  scores low), an HL "book review" presentation capped at 2/6 for B1, "idiomatic" read broadly,
  regional varieties not penalised, and Paper 2 rules (quoted justification for true/false, answers
  within the cited lines). Unverified (`examiner-instructions-2026`): hints for an AI marker, never a
  rule that moves a mark, until re-cited from the IB page.
- **Emitting an AI criterion mark is its own decision** (ADR 0019 rule 6): a new ADR naming the
  pipeline (ADR 0002's three layers are the default starting point) and calibration evidence against
  IB-marked samples. Until then, IB practice feedback quotes and explains descriptors without numbers.

## §9 Honesty rules for the product

0. IB exam papers, markschemes and specimen material are never reproduced or adapted into app
   content — their licence names app developers explicitly.
1. Not affiliated with or endorsed by the IB; never "official IB" practice, "IB-approved", or the IB
   logo.
2. Never call a topic required (§3.2), a text-type list "the Paper 1 list" (§3.4), or a past-session
   grade range "your grade" or a prediction (§8).
3. A 2029+ learner is told their guide is new and not yet covered, not served 2020 rubrics (§2).
4. Learner-facing descriptor text is the guide's English wording; the IB's French edition is not
   transcribed here. Coaching voice may explain a descriptor in either language.

## §10 What to build on this foundation — mode map

In recommended order. Each mode lists what the foundation already gives it and what is missing.

| # | Mode | Uses from `src/domain/ibdp/` | Missing before it can ship |
|---|---|---|---|
| 1 | **Oral Part 3 — general discussion drill** (theme conversation with an AI examiner) | `THEMES` questions, `TOK_QUESTIONS`, `DISCUSSION_QUESTION_PURPOSES`, `EXAMINER_CONDUCT`, `FLUENCY_DEFINITION` | Examiner prompt; a French question bank per theme (original) |
| 2 | **Individual oral simulator — SL** (prep timer, 10-note pad, two stimuli, three timed parts, recorded) | `ORAL_FORMAT.SL`, `STIMULUS_REQUIREMENTS.SL`, `PRESENTATION_EXPECTATIONS`, conduct rules, `ORAL_CRITERIA.SL` | A licensed, francophone visual-stimulus bank (§11); marks policy (§8) |
| 3 | **Individual oral simulator — HL** | `ORAL_FORMAT.HL`, `STIMULUS_REQUIREMENTS.HL`, `LITERATURE_HL`, `ORAL_CRITERIA.HL` | Extract source (§11): learner-supplied extracts from their own two works |
| 4 | **Paper 1 writing studio** (three tasks from different themes, text-type choice, timer, word counter, criterion feedback) | `ASSESSMENT.*.paper1`, `PAPER1_CRITERIA`, `PAPER1_CONTEXT_NOTE`, `TEXT_CATEGORIES`, `CONCEPTS` | Original task bank; text-type conventions bank (§11); marks policy |
| 5 | **Text-type and register trainer** (criterion C) | `TEXT_CATEGORIES`, `CONCEPTS` | Conventions bank in French (§11) |
| 6 | **Paper 2 listening and reading practice** | `ASSESSMENT.*.paper2`, `TEXT_FORMS`, `GLOSSARY` (authentic text) | Original texts and audio with regional accents; item bank with markschemes; `paper2-*` items resolved |

Why this order: the app's strength is spoken French (recorder, transcription, voice, examiner
prompts); the oral is a quarter of the grade and the most IB-specific component; Part 3 needs no
image or literary content, so it ships first and de-risks the examiner. Paper 2 is the most
content-hungry and the least differentiated, so it comes last.

Integration the first mode needs (not designed here): a programme choice beside the existing
Exam/Junior switch, plus level and session (§2); IB activity kept out of 0520 aggregates and the
0520 scored pipeline (ADR 0019 rule 2); a backend quota feature for any new AI call (backend
`CLAUDE.md`: features are seeded in `ai_quota_limits` by migration first).

## §11 Content the foundation does not contain

All of it must be original or properly licensed (the ADR 0008 stance; IB papers are never copied):

- **Visual stimuli (SL):** photo, poster, illustration or advertisement; clearly one theme; culturally
  francophone; minimal French text that gives no language away; enough detail to describe and
  interpret; labelled in French with its theme (pp.43, 64–65). Image rights must be owned or
  licensed and recorded per image.
- **Literary extracts (HL):** from works originally written in French. Most set works are in
  copyright, so the app should not ship extracts of them; the learner pastes ~300-word extracts from
  their own two works (stored for that learner only). Public-domain works can seed demos.
- **Text-type conventions** (layout, openings and closings, headline/subheading, register markers in
  French): not in the guide; author them as app content, labelled as such.
- **Paper 1 tasks, Paper 2 texts and items, theme question banks:** original French; the guide's
  third definition of an authentic text allows texts created in French "based on an authentic
  scenario" (p.64).

## §12 Open questions and owner to-dos

From `src/domain/ibdp/unsourced.ts`, plus product decisions. Each needs the owner:

1. **Access to the IB programme resource centre** (through a school or teacher)? It holds specimen
   papers, markschemes, subject reports, grade boundaries and teacher-support IO samples with marks —
   the calibration set any AI marker needs (§8).
2. **IB Instructions for examiners 2026** (`examiner-instructions-2026`): open
   `ibpublishing.ibo.org/exinst/apps/exinst/index.html?doc=EX_instructions_2026_e&part=9&chapter=1`
   in a browser, save as PDF; it turns the reported examiner notes into cited rules.
3. **Paper 2 reading** (`paper2-reading-format`): a French B reading paper and markscheme (SL, HL).
4. **Last LB2020 session** (`lb2020-last-session`): the IB "Retaking examinations" page, saved as PDF.
5. **Marks policy** (§8): decided 2026-12-03 — criterion marks, gated on calibration (ADR 0020); the
   calibration thresholds in ADR 0020 are proposed and still need the owner's confirmation.
6. **Who first:** decided 2026-12-03 — SL first. SL visual stimuli are open-licence Wikimedia Commons
   photos, licence recorded per image (§11).
7. **February 2027:** transcribe the revised guide (`LB2029`, §13) before August 2027 first teaching.

## §13 Extending and verifying

- Every verbatim string is checked against local PDFs on its cited page(s):
  `npm run ibdp:verify-guide -- <guide.pdf> --doc lang-b-updates=<pdf> --doc lang-b-overview-fr=<pdf>`
  (paths outside the repo; needs `pdftotext`). Log runs in
  `verification-log.md`.
- New data lives in `src/domain/ibdp/` with citations; working rules are in its `CLAUDE.md`.
- A new edition: add its document to `sources.ts`, edition-tag the data, extend `editions.ts`,
  extend `exactQuotes.ts` and the tests, then verify against the new guide.
