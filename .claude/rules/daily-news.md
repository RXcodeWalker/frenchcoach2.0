---
paths:
  - "src/data/news/**"
  - "src/features/news/**"
  - "src/screens/DailyNewsFlash.tsx"
---

# Daily News Flash

Known traps for this area. Moved out of the root `CLAUDE.md`; loaded automatically when Claude works with matching files. Keep entries to invariants and traps — history belongs in `verification-log.md` or the spec in `docs/systems/`.

- **Daily News Flash is a hand-written bank, never AI-generated, played as a show (spec `docs/systems/daily-news.md`, owner 2026-11-11, rebuilt 2026-11-14).** Stories live in `src/data/news/editions/` and their segments under the same id in `src/data/news/segments/` (`week*.ts`: Intox ou info, L'interview, Pour ou contre; `reporter*.ts`: Le journaliste, Et après ?), joined in `data/news/index.ts`; all linted by `newsBankLint.ts` (three levels each, kid-safe, evergreen). Today's story is `rotation.ts`'s `editionForDay(localDay)` (`pinDate` editions on their day; `rotationIndex` skips pinned days). A new or edited story or segment needs a "Record voices" run (catalogue source `news`: sentences, the fake line, the prompts, Henri's interview reactions, his journalist answers and his guess). The review is answer by answer: `show/answerReview.ts` places each fix of the one feedback call under the answer it quotes — never show that call's `improved_answer` as one block again. Le journaliste's check is deterministic (`show/journalistCheck.ts`, Question Detective's word forms) and Henri answers in the third person; Et après ?'s `henri` line is a labelled guess, never an invented outcome. XP is earned **once per edition-day, for the weekday's featured segment only** (`show/showPlan.ts`), keyed on `Session.contentId` = `news:<editionId>:<YYYY-MM-DD>` (local, not synced); a practice segment writes no Session. The streak, week strip and archive read the **day** from that key, never the edition id (adding an edition moves the rotation) — keep the format. **News feedback carries no marks**: `NewsCoachFeedback` never reads `scores`/`cefrLevel`, and `Session.score` is the hidden participation score `showScore`. No XP penalty for the transcript.
