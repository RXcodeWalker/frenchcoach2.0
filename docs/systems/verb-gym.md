# Verb Gym

A standalone Explore game: **a full conjugation engine with infinite drills**. The learner types a form, says it, or hears it and picks it. It awards **no XP**, writes **no Session**, makes **no request to any server of ours**, and stores only its own local record. Cite as `verb-gym §N` — do not renumber.

Flag: `verbGym` (`live`; rollback `coming-soon`). Route: `/verb-gym` (Explore → Words & Grammar). Storage: `STORAGE_KEYS.verbGym`. Data licensing: `docs/decisions/0017-verb-data-is-written-in-house.md`.

## §1 What it is, and is not

- Three tabs: **Drill** (setup → endless run → summary), **Verb tables** (look up any verb), **Tense guide**.
- A game for its own sake. It never changes a mark, a streak, mastery or the coach, and nothing in `src/domain/igcse` or `src/domain/learn` is imported (`verbGym.isolation.test.ts`). Lifting the no-XP rule is the owner's call and a deliberate edit to that test.
- Not a Cambridge scorer. The verb list and the level a tense joins at are a teaching order, **UNVALIDATED**, and not the 0520 vocabulary list.

## §2 The engine (`src/domain/conjugation/`)

Pure TypeScript: no app imports, no clock, no randomness (`verbGym.isolation.test.ts` pins it).

- A verb names a **model**; the model builds its **principal parts** (`Principal`): present, imparfait, future, conditional, subjunctive, passé simple (six forms each), the imperative (tu, nous, vous, or none), the four spellings of the past participle, the present participle and the helper verb.
- **Regular families** (`regular.ts`): `er`, `ir` (finir), `re` (vendre), plus the spelling changes — `ger`, `cer`, `eler`, `eter`, `e-er` (acheter), `é-er` (préférer), `é-ger` (protéger), `oyer`, `ayer` (paie/paye), `envoyer`.
- **Irregular models** (`irregular.ts`): 37 hand-written specs relative to a *base* infinitive, and a prefix mechanism — `comprendre`, `apprendre`, `surprendre` share `prendre` — plus six families built from the infinitive's own root (`partir`, `ouvrir`, `aitre`, `indre`, `uire`, `clure`). 56 models in all. The registry is `models.ts`.
- **Forms** (15): présent, imparfait, passé composé, plus-que-parfait, futur proche, futur simple, futur antérieur, conditionnel présent and passé, impératif, subjonctif présent and passé, passé simple, participe présent and passé. `conjugate(verb, form, subject)` returns the answer a learner types (`answer`), other accepted spellings (`alts`) and the whole phrase (`phrase`).
- **What the composer handles** (`conjugate.ts`): the helper verb for compound tenses; agreement of the participle (`elle est allée`; `je` and `tu` accept either gender; `nous`/`vous` accept all four); the reflexive pronoun with elision (`je m'habille`, `il s'est lavé`); the hyphenated reflexive imperative (`lave-toi`); `que`/`qu'` before a subjunctive; impersonal verbs (only `il`); verbs with no imperative; verbs that take either helper (`sortir`: être drilled, avoir accepted).
- **Subject pronouns are not part of the answer.** The prompt shows the subject; a learner may type it or not.

### Changing the engine

1. Add or fix the model in `irregular.ts` / `regular.ts` and register it in `models.ts`.
2. Add golden rows to `golden.test.ts`, **written from the grammar, not copied from the engine's output**. The invariants (`invariants.test.ts`) run over every verb and fail on a wrong stem; they have been mutation-checked.
3. Add a one-sentence note for the model to `MODEL_NOTES` in `features/verbGym/feedbackText.ts` (a test fails if a model in use has none).

## §3 The verb list (`src/data/verbs/`)

546 verbs — A1 102, A2 122, B1 172, B2 150 — in five files by family. One line each: `infinitive|English|level|model|flags`. The model is inferred from the ending when empty (`-ger`, `-cer`, `-er`, `-ir`, `-re`). Flags: `E` être, `A` avoir (overrides a model that defaults to être), `B` être/avoir, `I` impersonal, `N` reflexive without agreement, `H` aspirated h.

- **Infinitives are permanent ids**: "my slips" refers to `inf|form`.
- Reflexive verbs are written as taught (`se laver`, `s'habiller`); the engine strips and restores the pronoun.
- Pool chips come from a verb's tags: regular -er / -ir / -re, spelling changes, irregular, être verbs, reflexive.
- `invariants.test.ts` checks every line's shape and that every model exists; `guide.test.ts` checks every model in use has a note.
- Known gaps are listed in ADR 0017.

## §4 Three ways to answer

### Type it
`features/verbGym/judge.ts` (pure). The answer is the verb part (`ai mangé`, `me lave`, `vais manger`).

| Verdict | When | Points |
|---|---|---|
| correct | An accepted spelling, once capitals, spacing, a hyphen-as-space and a typed subject pronoun (`j'ai mangé`, `que tu manges`) are set aside | 10 |
| accent | The right letters, a missing or wrong accent | 5 |
| close | One letter off (two for a long form), and not itself a real form of the verb | 0 |
| wrong | Anything else | 0 |

Both readings of the typed text are compared — as typed and with a leading pronoun removed — because for a reflexive verb `nous levons` *is* the answer (the reflexive pronoun is `nous` too). `diagnose` then says what a wrong answer actually was: **another real form of the verb** ("that is the imparfait, this asks for the conditionnel"; same tense, other person first), the wrong helper verb, a participle not agreed, a regular ending on an irregular verb, a missing reflexive pronoun, or the infinitive. A one-letter slip that is another real form (`mangerai` for `mangerais`) is **wrong, not close**. The answer box keeps spell-check, autocorrect and capitalisation off, and has a French-letters bar.

### Say it
Chrome/Edge captions (`useRecording`), behind `SpeakingConsentGate`, no AI quota, no pronunciation mark, no server of ours (`verbGym.isolation.test.ts`: the microphone has one door, `AnswerBoxes.tsx`). Off with the reason when the browser has no speech recognition or the device is offline (the setup says why); Type it is always one tap away. The learner sees **what was heard** and chooses Check this or Say it again — a recogniser mishears and must not cost a miss.

Marking is by **sound** (`sound.ts`): `mange`, `manges` and `mangent` are one sound, as are `parlais`/`parlait`/`parlaient` and `parlé`/`parler`/`parlez`, so any of those spellings counts (and the feedback names them: "These sound the same, so only the spelling tells them apart"). The key is **strict about é and è**: `vous parlez` is not `il parlait`, `je parlerai` is not `je parlerais` — a spoken answer must not hide a tense error. (Checked over every -er verb in `sound.test.ts`.)

### Hear it, pick it
The browser's own French voice says the form (subject and all). Two questions, both four choices:

- **Which did you hear?** The right phrase plus the three nearest-spelling forms of the same verb that **sound different**.
- **Which tense is it?** (only with at least three tenses chosen) The right tense plus others that do not sound like it for this verb and subject, so the question has exactly one answer.

The fairness rule is the **loose** sound key (`phraseSoundKey`), which also merges é with è, because a listener or a regional accent can mix them: no two choices in a hear question ever share a key. Pinned by 1,500 generated questions of each kind (`drill.test.ts`).

**Voice.** Every form is generated, so none is in the recorded-voice catalogue and none costs Azure characters: all are said through `TTS.speak` with no `recorded` flag and only when the browser has a French voice (`canSpeakFrench(false)`). With no French voice, Hear it is switched off and says so; an English voice reading French would teach the wrong sound.

## §5 The endless drill (`drill.ts`)

Pure and seeded. A setup is a **mode** (Type, Say, Hear, Mixed), a **level** (verbs at that level and easier), the **tenses** (a level picks its tenses; presets Now / Past / Future / Subjunctive; any can be toggled), a **verb pool** and a **focus** (anything, or My slips).

- A run never ends by itself. Each question draws a (verb, form) pair, then a subject. A pair in "my slips" is four times as likely; a verb from the last eight questions a tenth as likely; the same verb never comes twice running.
- The **passé simple** is a reading tense: only third-person subjects. Impersonal verbs only `il`. Verbs without an imperative are skipped for it.
- In Mixed, the ways of answering are weighted type 5, say 2, hear-spell 2, hear-tense 1.5, among those the device can do. A hear question with no fair choices falls back to typing.
- **Drill this verb** (from a verb's table) drills one verb across the tenses chosen; it is never saved as the last setup.
- **My slips** are (verb, tense) pairs. A miss adds one; two clean answers in a row remove it; a hinted answer is not clean. Up to 80, newest kept.

## §6 Score

Game points, never styled as XP. A full answer 10 plus a streak bonus (0–5); an accent slip 5; a hint halves a right answer and does not extend the streak. A run needs **10 answers** to earn stars (≥ 90 % three, ≥ 75 % two, ≥ 50 % one; an accent counts half) and a "most right in a run" best; the **best clean streak** counts at any length. Bests are per way of answering. Nothing is taken away for a miss.

## §7 Verb tables and the Tense guide

- **Verb tables**: search French or English (`to buy`, `buy`, `acheter`), then every form person by person with a play button per line (browser voice), the helper verb, both participles, the model's note and a few verbs that follow the same pattern.
- **Tense guide** (`guide.ts`): for each of the 15 forms what it says, how it is built, words that point to it, one trap, three examples with English. Plus the être verbs (DR MRS VANDERTRAMP), the irregular future stems and the spelling-change rules. **Every example names its verb, form and subject, and `guide.test.ts` fails if the French sentence does not contain the form the engine produces** — the guide cannot drift from the drills.

## §8 Storage and isolation

One local key, `frenchCoach_verbGym` (versioned): bests per mode, the last setup, "my slips" ids, recent question keys, per-tense tallies. Ids and numbers only — **never what was typed or said**. Not synced, and not read by the coach or Progress.

`verbGym.isolation.test.ts` fails on: an XP/Session/`AppContext`/analytics/sync/`apiClient`/quota import; any `domain/igcse` or `domain/learn` import; `fetch(`, `/api/` or another server call; a second storage key; `recorded: true`; microphone use outside `AnswerBoxes.tsx`; and any import in the engine or data that is not the engine's own. `verbGym.designRules.test.ts` holds the UI to the Design System v2 rules (no glow, gradients, hover scale, looping motion, emoji, raw colour or text under 12 px).

## §9 Not done, and UNVALIDATED

- The tense-per-level plan, every verb's level and every English gloss are product choices with no authority behind them; a teacher's review of the list is owed.
- The strict/loose sound keys are written for forms of one verb. They are not a phonetic transcription and have not been tested against a real speech recogniser or a real French voice on a phone — only against the engine's own forms.
- Say it and Hear it have not been exercised on a real device; the tests mock the recogniser and the voice.
- No recorded voices for the forms. Recording the 60 commonest verbs in the present and the passé composé would be about 60 × 2 × 9 phrases of ≈ 14 characters ≈ 15k characters — small, but it is the owner's call against the shared budget (`BUDGET_LIMIT_CHARS`), and a normal "Record voices" run would then need those lines in `collectLines.ts`.
- Not wired to the coach, My Plan, the learner model or the weekly plan: a drill does not feed any "grammar to work on" list. That would be a flagged, owner-decided step like the learner model's own readers.
