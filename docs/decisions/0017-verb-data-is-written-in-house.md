# 0017 — Verb Gym's conjugation engine and verb list are written in this repo; no outside table is imported

Date: 2026-11-29
Status: Accepted

## Decision

1. **The conjugation engine (`src/domain/conjugation/`) and the verb list (`src/data/verbs/`) are written for this app.** Every
   irregular stem, ending, spelling-change rule, gloss and level in them was authored here from the grammar. No third-party
   conjugation table, library, dataset or lexicon is imported, bundled, translated, scraped or used as a source.
2. **No outside conjugator is used as a test oracle either.** The tests are (a) hand-written tables
   (`domain/conjugation/__tests__/golden.test.ts`) and (b) rules the grammar itself guarantees, checked over every verb
   (`invariants.test.ts`: imparfait = the *nous* stem + -ais, the conditional = the future stem + the imparfait endings,
   the subjunctive = the *ils* stem + -e, and so on). A data change that breaks one is an error in the data.
3. **Adding outside data later needs its licence checked first, and a new ADR.** The table below is the check done on
   2026-11-29; it is not a licence to use any of it.

## What was checked

| Source | What it is | Licence | Verdict |
|---|---|---|---|
| Verbiste (French verb database + conjugator) | The data behind most free conjugators | **GPL** (stated in the brief; also named as the data source by the two packages below) | Do not import. A GPL data file shipped in a closed web app puts the combined work under the GPL. |
| `conjugation-fr` 0.3.4 (npm) | "Based on the Verbiste database", about 7,000 verbs | **GPL-2.0** (registry metadata, 2026-11-29) | Do not import. |
| `mlconjug3` 4.0.1 (PyPI) | Machine-learning conjugator | **MIT** for the code; trained on Verbiste (its README says so), so the data it carries is GPL | Do not import code or model. |
| `french-verbs` 5.4.0, `french-verbs-lefff` 3.4.0 (npm) | Conjugation and verb-property data "based on the Lefff content" | **Apache-2.0** for the package (registry metadata, 2026-11-29); the Lefff lexicon underneath has its own licence, **not checked here** | Do not import until the Lefff licence is read and found compatible. |
| Wiktionary conjugation tables | Community-written tables | Believed **CC BY-SA** (share-alike); **not checked here** | Do not import. |

Conjugated forms are facts about the language, and a rule-based engine that *generates* them is not a copy of anyone's
table. What is protected is the *compilation* — someone's chosen list of verbs, model assignments and glosses — and that
is what GPL-licensed databases make share-alike. Writing the engine and the list from the grammar, without opening
those compilations, is what keeps this app clear of them.

## Why

- A GPL, CC BY-SA or unclear-licence file in the repo would be a legal question the owner has not decided, attached to a
  free game. Writing the 546 verbs and 56 models cost less than that question.
- A rule engine is a better product than a lookup table: it produces any form, so the drills never run out, the
  feedback can name the rule that was broken ("a -ger verb keeps its soft g"), and "that is the imparfait, not the
  conditional" is a lookup in the verb's own forms.
- The list is small enough to review by a teacher, and every verb's level is a visible, editable choice.

## Consequences

- **The verb list has no authority behind it.** Levels (A1–B2) and the tense a level adds are a teaching order, not a
  published syllabus — `UNVALIDATED`, and not the Cambridge 0520 vocabulary list. Nothing in Verb Gym is a rubric
  number, so `CLAUDE.md`'s "every rubric number is sourced" rule does not apply to it, and nothing in it feeds the
  scorer or a mark.
- **Gaps are known.** Not modelled: *asseoir*, *acquérir*, *vêtir*, *résoudre*, *coudre*, *moudre*, *haïr*, *bouillir*, *maudire*,
  *inclure*, *nuire*, *luire*, the passé antérieur and the literary subjunctive imperfect. Add a model first, with
  golden rows, then the verbs.
- **A wrong form is a bug in this repo.** There is no upstream to blame or to diff against. The two safeguards are the
  golden tables and the invariants; a native-speaker review of the list is still owed (`verification-log.md`).
- The same rule will apply to any future list (nouns, adjectives, a pronunciation lexicon): check the licence before the
  data comes in, and record it here or in a new ADR.
