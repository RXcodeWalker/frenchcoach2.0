# Answer Builder

A standalone Explore game: **assemble an exam-quality answer from parts (opinion, reason, example, a second time frame, a linking word), then say it.** It teaches the "develop your answer" structure by **counting the structures in the answer, never by giving a mark**. It awards **no XP**, writes **no Session**, makes **no request to any server of ours**, and stores only its own local record. Cite as `answer-builder §N` — do not renumber.

Flag: `answerBuilder` (`live`; rollback `coming-soon`). Route: `/answer-builder` (Explore → Speak & Listen). Storage: `STORAGE_KEYS.answerBuilder`.

## §1 What it is, and is not

- It is the *active* version of the Exam Guide's chapter 4 ladder (`features/examGuide/guideContent.ts`, `ANSWER_LADDER`, which is read-only): the learner builds the ladder's rungs instead of reading them.
- **Never a mark.** No band, grade, score, points, percentage or "x out of y" verdict anywhere (ADR 0005's rule, held here for a game by `answerBuilder.isolation.test.ts`, which fails on those words in any code or string). The only numbers are counts of what is *in* the answer: parts, sentences, words, time frames, and — after saying it — how many parts the captions picked up. No cue is chosen by how an answer went; the only sound is the neutral `complete` at the end of a round.
- **The five parts are a teaching device, UNVALIDATED** as a description of any examiner's mark scheme. No rubric number is used or cited, and nothing in `src/domain/igcse` or `src/domain/learn` is imported. Lifting any of these limits is the owner's call and a deliberate edit to the isolation test.
- Not a Cambridge scorer, and it never changes a streak, mastery or the coach.

## §2 The five parts

Built in this order (`BUILD_ORDER`), said in this one (`SPEAK_ORDER`):

| Part | What it does | Signal words |
|---|---|---|
| Opinion | says what you think, not just what is true | J'adore, Je trouve (que), Je pense que, À mon avis, Ce qui me plaît, Pour moi… |
| Reason | says why | parce que, car, puisque |
| Example | shows the point with something real | Par exemple, |
| Time frame | takes the answer out of the present, into the past (passé composé) or the future (futur proche, futur simple) | l'année dernière, j'ai… · le week-end prochain, je vais… |
| Linking word | joins the idea before it to the sentence it leads into, and says how they fit | De plus · Mais · Donc · Cependant… |

The **linking word is chosen last** because it joins two parts that must already be there; in the finished answer it sits before the time-frame sentence. The plain answer the learner starts from (the *seed*) is in the present and is the "before" picture.

## §3 The bank (`src/data/answerBuilder/`)

24 hand-written prompts — A2 14, B1 10, eight topics, at least three each — in `promptsA2.ts` / `promptsB1.ts`. Ids (`ab-free-1`) are permanent: the "seen lately" list refers to them. Never AI-generated, never read from the exam bank, a past paper or Learn.

A prompt holds a question, the seed, and for each of opinion / reason / example the card that belongs plus **two decoys fixed by position** (so the bank carries no labels):

| Part | decoy 0 (wrong sort) | decoy 1 (right sort, does not belong) |
|---|---|---|
| Opinion | a reason ("Parce que…") | a plain fact |
| Reason | the opinion said again ("et c'est vraiment super") | a reason for something else |
| Example | the reason said again | an example of something else |

A prompt has **two time-frame sets** (`past`, `future`), each with its own `relation` (`addition`, `contrast` or `consequence`), the right sentence and a **mismatch** (the time word and the verb disagree: "Le week-end dernier, nous gagnons…"). The decoys for the time-frame part are that mismatch and the *other* frame's right sentence. Which frame a question uses is drawn per question (never three the same in a row), so one prompt plays two ways.

**Linking words are not authored per prompt.** `CONNECTIVES[level][relation]` holds them with their punctuation; every question offers one of each relation, and the right one is the relation of that prompt's time-frame sentence. Writing rules that keep the relation unambiguous: *addition* is a parallel fact that no cause links; *contrast* is the opposite of what was said; *consequence* is a decision with a purpose clause and **only ever in the future** (`bank.test.ts` fails on a past consequence).

Writing conventions the engine's sentence-joining relies on, all checked by `answerBuilder.bank.test.ts`: seeds, examples and time-frame sentences are whole sentences ending in a full stop; opinions and reasons are clauses with no final punctuation (the answer reads "<opinion> <reason>." as one sentence); typographic apostrophes (’); every right card contains its `signal` words; every decoy is demonstrably the wrong sort (a reason decoy starts with a reason word, a fact decoy contains no opinion marker, a mismatch keeps its time word); no card repeats and no decoy equals a right card; no mark/score wording.

### Adding a prompt

1. Add it to the right level file with a permanent id; fill all of seed, opinion, reason, example, `past`, `future`.
2. Run `npx vitest run src/features/answerBuilder`. The bank test says what is wrong. Ambiguity between two linking relations is the usual trap — read the sentence after each of "De plus", "Mais" and "Donc" and be sure only one fits.
3. Nothing is recorded: the answer is assembled on the device (§6), so no "Record voices" run is needed.

## §4 The engine (`features/answerBuilder/engine.ts`)

Pure and seeded: no clock, no storage, no randomness except the generator passed in (`answerBuilder.isolation.test.ts`). A **question** is a prompt turned into five offers of three cards each (one right). `pick` takes the card for the part being built: a wrong card is explained, taken off and the part counts as *mixed up*; the right one joins the answer with a line on why it belongs. `explainWrong` has one message per kind of decoy, and the linking-word message names both relations ("“Mais” signals a contrast. Here the next part adds another idea in the same direction.").

A round is **five** prompts for a whole answer (six for opinion + reason, eight for a single part): this level only, **fresh before seen-lately before a new topic** (a prompt seen lately is never preferred over an unseen one), a different topic each where the bank allows. A `Setup` is a level (A2 / B1), a **practice** (whole answer, opinion and reason, examples, time frames, linking words) and English help. In a practice the parts not being practised are **given** — built for the learner and shown as such — so one part is drilled in a few seconds; given parts count in the answer but never as a try.

`comparison` is the point of the game in four numbers each: parts, sentences, words and time frames, for the plain answer and the one built.

## §5 Say it (`SayAnswer.tsx`, `heard.ts`)

The learner hears the built answer (Hear it, Slower) and reads it aloud. Browser captions through `useRecording`, behind `SpeakingConsentGate`, **no AI quota, no pronunciation mark, no server of ours**; the answer being played stops before the microphone opens. Off with the reason when the browser has no speech recognition or the device is offline (the learner carries on regardless).

`heard.ts` is **not a pronunciation check and never a verdict**. It looks for each part's content words in what was heard (accents and capitals ignored, words of five letters or more may differ by one letter, a part counts when 60 % of its words are found, each heard word used once) and shows "Picked up" or "Not picked up" in a neutral role colour — never right/wrong, never red — with the note that captions miss words. The loose threshold is deliberate: a recogniser's miss must not read as the learner's.

## §6 Voice

The answer is assembled from the learner's choices, so no line of it is in the recorded-voice catalogue and none costs Azure characters: it is said through `TTS.speak` **without** `recorded` and only when the browser has a French voice (Verb Gym's `useFrenchVoice`). With no French voice, Hear it is off and says so; an English voice reading French would teach the wrong sound.

## §7 Storage and isolation

One local key, `frenchCoach_answerBuilder` (versioned): the setup used last, the count of answers built, the 30 prompt ids seen lately, and per part the last 20 tries as 0 (right first time) or 1 (a wrong card came first). Ids, flags and counts only — **never what was said or heard**. Not synced, not read by the coach or Progress.

The setup offers a practice for a part that has tripped the learner lately (at least 6 tries and 40 % of them mixed up; the worst part only) as "Worth another go: …" — never a percentage — and the round summary lists the parts mixed up with what each is and its signal words, plus a "Practise …" button.

`answerBuilder.isolation.test.ts` fails on: an XP/Session/`AppContext`/analytics/sync/`apiClient`/quota import; any `domain/igcse` or `domain/learn` import; `fetch(`, `/api/` or another server call; a second storage key, or storage use outside `store.ts`; `recorded: true`; the speech service used outside `audio.ts`; microphone use outside `SayAnswer.tsx`; clock/randomness/storage in the engine, the matcher or the bank; and any mark/band/grade/score/points/percentage wording in code or text. `answerBuilder.designRules.test.ts` holds the UI to the Design System v2 rules and adds two: what was picked up is never coloured right or wrong, and signal words are marked by weight and underline, not colour alone.

## §8 Not done, and UNVALIDATED

- The five-part model, every prompt, every linking-word choice and the A2/B1 split are product choices with no authority behind them; a teacher's read of the bank is owed. In particular a plan-sentence can read as *addition* or *consequence* in real French — the bank is written to avoid it, but it is a judgement.
- Say it and Hear it have not been exercised on a real device; the tests mock the recogniser and the voice. The captions matcher has been tested against the game's own sentences, not against what a real recogniser writes.
- Choosing is guided (three cards per part, wrong ones explained); the learner never writes or says anything *of their own* that the game reads. A free-speech mode that counted structures in the learner's own words would need a real parser and a validated rule set, and is not attempted.
- No recorded voices, and an assembled answer is never a model answer: it is the learner's own build.
- Not wired to the coach, My Plan, the learner model or the weekly plan — a flagged, owner-decided step. The only inbound link is the Exam Guide's "Open Answer Builder" button under the answer ladder (chapter 4, `ExamGuide.tsx`), shown only while the `answerBuilder` flag is `live`.
