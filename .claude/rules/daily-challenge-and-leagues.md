---
paths:
  - "src/features/dailyChallenge/**"
  - "src/services/dailyChallenge/**"
  - "src/screens/DailyChallenge.tsx"
  - "src/features/league/**"
  - "src/services/league/**"
  - "src/screens/League.tsx"
  - "src/services/progression/**"
---

# Server-owned Daily Challenge, leagues and the XP ledger caps

Known traps for this area. Moved out of the root `CLAUDE.md`; loaded automatically when Claude works with matching files. Keep entries to invariants and traps — history belongs in `verification-log.md` or the spec in `docs/systems/`.

- **Daily Challenge and Leagues are server-owned (relaunched 2026-11-26; spec `docs/systems/daily-challenge-and-leagues.md`; backend migrations `20261126090000` + `20261126090100`, applied to production 2026-11-27 (before that both screens said "being switched on"); flags `dailyChallenge`/`league` `live`, rollback `coming-soon`).** The Daily Challenge is 8 word-tile sentences per UTC day, marked one answer at a time by `daily_challenge_answer` against keys only the database holds; the client sends tile positions, never a score, and never imports `features/dailyChallenge/bank.ts`, `rebuildQuestions` or the rebuilder engine (a test pins it). It no longer opens an exam (ExamMode's Daily Challenge branch is gone, so it never spends the weekly exam). Its bank is the Sentence Rebuilder's sentences via a **generated** seed migration: editing `rebuildQuestions.ts` means `npm run daily-challenge:seed -- <timestamp>` and shipping that migration, or `dailyChallenge.test.ts` fails. Leagues: learners join on their first XP of the week (trigger on `xp_events`), the rollover heals itself on any `get_my_league()` call, and the zones come only from SQL `_league_zones` (`leagueView.ts` reads them; never compute zones client-side). `get_my_league`/`daily_challenge_board` return no user ids — keep it that way. **`submit_xp_event` clamps per source (`xp_source_limits`) and at 1500/24 h, answering ok:** a new client XP source needs a row there or it is worth 0, and a game that awards no XP stays at 0.
