# Classe Live — a live class quiz game

Live specification. Sections are cited as `classe-live §N`; never renumber them.

## 1. What it is

A teacher projects a game; students join on their phones with a 6-digit code and a name — no account, no app —
and answer each question by **tapping** a choice or by **saying (or typing) the French**. Fast answers score more;
a leaderboard runs on the board between questions. Afterwards the teacher has a report of every answer.

It is free: no AI, no quota, no allowance. It is a game for its own sake — **no XP, Session, streak, mastery, coach
or learner-model write**, on the host's side or the player's (`classeLive.isolation.test.ts`).

| Surface | Path | Who | Code |
|---|---|---|---|
| Phone | `/live`, `/live?code=482913` (the QR) | anyone, no account | `screens/ClasseLivePlay.tsx`, `features/classeLive/player/` |
| Host home | `/teach/live` | any signed-in account | `screens/classeLive/LiveHostHome.tsx` |
| Deck editor | `/teach/live/deck/:deckId` (`new`, `?copy=<starter>`, `?from=list`) | host | `LiveDeckEditor.tsx` |
| Board (projector) | `/teach/live/game/:gameId` | host | `LiveBoard.tsx`, `features/classeLive/host/BoardViews.tsx` |
| Report | `/teach/live/report/:gameId` | host | `LiveReport.tsx`, `features/classeLive/report.ts` |

Backend: migration `20261202090000_classe_live.sql` (backend repo); SQL spec `supabase/tests/plain_pg/classe_live_test.sql`.
Flag `classeLive` (`live`; rollback `coming-soon`). Entry points: the teacher dashboard's Classe Live card and Explore's
tile (Compete & Rewards) for students.

## 2. Who can host

Any signed-in account — **not** only invite-only teacher accounts. Spreading from one teacher to the next is the point,
and a teacher who has just seen it should be able to run it the same day. The host routes sit under `/teach/` so the
learner onboarding survey never blocks a host.

## 3. Trust model

- **The database is the game.** Phases, timers, marks and points are decided by `SECURITY DEFINER` functions; no client
  role has any privilege on `live_games`, `live_players` or `live_answers`. Saved decks (`live_decks`) are a plain
  owner-only table under RLS.
- **The answer key never reaches a phone before the reveal.** `live_player_state` sends the prompt and choices only;
  `key` (the answer, accepted answers, note) appears in the reveal phase. The phone code never imports the decks or the
  normaliser, so it cannot compute one either.
- **A player is a row plus a secret** (24 random bytes, returned once by `live_join`, stored as sha256). Every player call
  presents (player id, secret). Kicking or leaving makes the secret stop working. The phone keeps its seat in
  `STORAGE_KEYS.classeLiveSeat` (device-scoped, 12 h) so a refresh or locked screen rejoins as the same player.
- **Realtime is a nudge, never data.** One Supabase Broadcast channel per game (`classe-live:<gameId>`): the host sends
  `state` after every move, a phone sends `ping` after joining or answering. Receivers fetch the real state from the
  database, so a forged message can only cause an extra fetch.
- **Moves carry the version the host last saw** (`live_host_advance(game, version)`): a double click, a clicker and a
  second board tab can never skip a phase.

## 4. The game

`lobby → question(0) → reveal → scores → question(1) → … → reveal(last) → final`. "End game" scores an open question
and goes straight to `final`.

- **Read time:** answers open 3 s after a question starts (the board and phones count down "Get ready"), then run for
  the host's timer (tap 10/20/30/60 s; say-it 20/30/45/60 s; server clamps 5–120 / 5–180).
- **The board reveals on its own** when time is up (+0.6 s) or when everyone connected has answered (+0.9 s). The host
  can reveal early. Space, Enter, → and Page Down (a presentation clicker) move the game on.
- **Late answers:** accepted until 1.5 s after the deadline (network grace); never after the reveal.
- **Joining:** until the game is final, locked by the host, or idle for 12 h; at most 250 players; a host has at most
  five open games (a sixth closes the oldest).
- **Names:** 1–20 characters, unique in the game (case-insensitive), with a short blocked-word list (`_live_name_blocked`)
  — the host can also remove anyone from the lobby. Or the host picks **fun French names** (`names: 'generated'`):
  the server ignores the typed name and assigns "Croissant Rapide"-style names (epicene adjectives, so no agreement
  error is ever on the board).

## 5. Scoring

- Correct: `round(1000 × (1 − ½ × elapsed / duration))` — 500 to 1000 points, timed from when answers open, on the
  server's clock. Wrong or no answer: 0.
- Streak bonus at the reveal: `100 × (correct answers in a row before this one)`, capped at 500.
- Ties share a rank (`rank()`); the board shows rank movement since the last question.
- Points are a game score, never a mark. The report tells teachers to read "right", not points (speed is in points).

## 6. Marking a say-it answer

Compared, after `_live_norm`, with the question's accepted answers (up to 8). `_live_norm` ignores case, accents,
punctuation, apostrophes/hyphens, œ/æ and the spoken fillers *euh, heu, hum, hmm, bah, ben*. **Nothing else is
forgiven:** no typo tolerance and no "contains" match — a one-letter difference (grand/grande, heureux/heureuse) is the
point of a grammar question, and "contains" would let a student say both forms. The phone sends up to five recogniser
alternatives; any one matching is enough (forgives a recogniser that mishears a word). Numbers: phones often write
digits, so accepted answers should include the digits form ("J'ai 15 ans") — the editor says so and the ready-made decks
do it. `features/classeLive/norm.ts` is a port used only by the editor (shared vectors in `norm.test.ts` and the SQL
test, Part 1).

Speech uses the browser's recogniser (Chrome/Android, Safari/iOS) with `lang = fr-FR`; nothing is recorded or uploaded by
this app. "Type instead" is always offered (a noisy room, a blocked mic, a browser without speech recognition).

## 7. Content

- **Ready-made topic decks** (`starterDecks.ts`, hand-written, 10 × 12): one per IGCSE topic area, tap questions both
  ways with plausible same-topic distractors, plus four say-it questions each.
- **Grammar decks:** the Boss Battle bank (`features/bossBattle/bank.ts`, 300 sentences) as say-it questions, its rule as
  the note.
- **The host's own decks** (`live_decks`, max 50, ≤ 60 questions): written question by question, copied from a
  ready-made deck, or **pasted as a word list** (`wordList.ts`: one pair per line split by `=`, a dash, `;` or a tab;
  modes Mix, French → English, English → French, Say it; seeded so a list always builds the same game).
- Starter deck ids are permanent. Every deck is held to the server's limits by `starterDecks.test.ts` /
  `validate.ts` (mirror of `_live_questions_valid`).

## 8. The report

`live_host_report`: per question — share right, average time, choice counts, the most common wrong say-it answers
("common slips"), how many were spoken; per player — rank, points and every answer. "Worth going over" lists the
asked questions under 70 % right. CSV download (one row per student; cells are guarded against spreadsheet formulas);
"Play again" and "Replay the N hardest" start a new game from the report. Reports stay until the host deletes them.

## 9. Phones in a classroom

- **School networks that block websockets:** the phones poll every 2.5 s while the Realtime channel is down (8 s while
  it is up, as a safety net) and fetch again at each deadline; the board polls every 1.5 s and says "Live link off" so
  the teacher knows why phones lag.
- **The phone makes no sound** (thirty phones beeping); the board plays the neutral `ready`/`complete`/`victory` cues,
  with its own mute. The phone's recogniser calls `useMicSilence`.
- Both board and phones hold a screen wake lock.
- Timers count to the server's `endsAt` through a clock offset taken from the quickest round trip (`clock.ts`), so
  every screen shows the same deadline whatever the device clock says.

## 10. Known gaps

- The phone page runs before every gate, so it has no guardian-consent check: a player has no account. A signed-in
  `pending` under-13 learner who opens `/live` can use the browser recogniser (as in Speaking Arena — the owner deferred
  privacy work, 2026-10-24).
- No team mode, no images, no host-side "rename a player".
- Not yet tested on a real classroom network or a real projector.
