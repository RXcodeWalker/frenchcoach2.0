---
paths:
  - "src/features/share/**"
  - "src/screens/Profile.tsx"
---

# Shareable progress cards

Known traps for this area. Moved out of the root `CLAUDE.md`; loaded automatically when Claude works with matching files. Keep entries to invariants and traps — history belongs in `verification-log.md` or the spec in `docs/systems/`.

- **Shareable progress cards (`src/features/share/`, Profile → "Share your progress") are drawn in the browser and never uploaded.** `shareCards.ts` is the pure model (streak, best answer, exam countdown), `renderShareCard.ts` paints a 1080×1350 canvas with a **fixed light palette** (copied by value from the v2 role tokens — a card must look the same in dark mode and wherever it is posted, so don't read live theme tokens), `shareCardActions.ts` is the Web Share (image + caption, link inside the caption) → save image → copy text ladder. Rules: a card exists only when real data does (no streak → no streak card; `daysUntilExam` null/negative → no countdown); the best answer is a **Learn `practice` Session only** with an Exam-standard `score` ≥ 7 (`BEST_ANSWER_MIN_SCORE`) and labelled "at exam standard" — never a marked-level score, an exam /40, a game or news session; the countdown claims no grade or prediction; the caption never contains the learner's words (those are only in the picture they preview). Every face on a card is Bricolage Grotesque — the quoted answer is deliberately not in the exam serif (owner, 2026-11-18; `shareFont.test.ts`). The shared link is `SITE_URL/?utm_source=share&utm_medium=card&utm_campaign=<card>` — utm_* is the only query PostHog keeps. Telemetry is `share_card_viewed`/`share_card_action` with enums only (`card`, `method`, `outcome`).
