---
paths:
  - "src/features/classeLive/**"
  - "src/services/classeLive/**"
  - "src/screens/classeLive/**"
  - "src/screens/ClasseLivePlay.tsx"
  - "backend/supabase/migrations/*classe_live*"
---

# Classe Live (live class quiz)

Spec: `docs/systems/classe-live.md`. Keep entries to invariants and traps.

- **The database runs the game; clients only show it.** Phases, timers, marks and points live in the backend
  migration `20261202090000_classe_live.sql` (SQL spec `supabase/tests/plain_pg/classe_live_test.sql`). No client role
  touches `live_games`/`live_players`/`live_answers`; the Realtime channel only nudges a refetch — never put game data in
  a broadcast or trust one. Host moves pass the version last seen (`live_host_advance`).
- **The phone (`/live`) has no account and runs before every gate** (`App.tsx`, like `/parent`): it imports no
  analytics, no sound, no decks and no normaliser, and never gets an answer key before the reveal
  (`classeLive.isolation.test.ts`). Its only storage is the device-scoped seat key.
- **No XP, Session, mastery, coach or AI anywhere in Classe Live** (same test). Points are a game score, never a mark.
- **Say-it marking is exact after `_live_norm`** — no typo tolerance, no "contains". `features/classeLive/norm.ts` is a port
  for the editor only; change both together (shared vectors: `norm.test.ts` ↔ the SQL test's Part 1). The question limits
  in `validate.ts` mirror `_live_questions_valid`.
- **Starter deck ids are permanent**; every deck must pass `starterDecks.test.ts`. Grammar decks come from the Boss Battle
  bank — keep its shape.
- Any signed-in account may host (no teacher invite); host routes stay under `/teach/live` so `OnboardingCheck` exempts them.
