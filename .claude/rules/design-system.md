---
paths:
  - "src/**/*.tsx"
  - "src/index.css"
  - "src/styles/**"
  - "tailwind.config.js"
  - "design_handoff_frenchcoach_v2/**"
  - "src/components/motion/**"
  - "src/components/ui/**"
---

# Design System v2: tokens, fonts, motion, colour rules

Known traps for this area. Moved out of the root `CLAUDE.md`; loaded automatically when Claude works with matching files. Keep entries to invariants and traps — history belongs in `verification-log.md` or the spec in `docs/systems/`.

- **Design System v2 (`design_handoff_frenchcoach_v2/`, decisions in its `DECISIONS.md`).** Light is the default theme; colours come only from the role tokens in `src/index.css` (the two token blocks are the design system's drop-in — `tokenContrast.test.ts` holds them to AA). Bricolage Grotesque everywhere (`font-numeral` = Bricolage 500 tabular); There is no serif (owner, 2026-11-20): Libre Baskerville was removed everywhere, and `font-exam`/`.exam-serif` are historical class names that now resolve to Bricolage — never reintroduce a serif or an italic phrase face. Motion is only the eight named motions in `src/components/motion/variants.ts` (enter, slide, press, fill, celebrate, streak, record, correct) — no glow, gradients, hover scale, looping pulses or text under 12px on the redesigned screens, and no confetti **except `components/motion/Burst`** (owner, 2026-11-21): a one-shot canvas burst (< 3 s, role-token colours, never loops, nothing at all under reduced motion; physics in the pure `burstPhysics.ts`) used only for the end of first-run setup and a returning learner's welcome — never on a result, mark, session summary or anything assessed. Topic visuals come from `features/topics/topicVisuals.ts` via `TopicChip` (hue only inside the chip), never `Topic.icon` (emoji, kept as data); achievement icons from `features/profile/achievementDisplay.ts`. Each screen renders its own `TopContextBar` (sticky — `MainLayout` must stay `overflow-x-clip`, not `overflow-hidden`); a screen that needs the whole mobile viewport calls `useHideDock`.
- **Learn and feedback surfaces take colour from role tokens only (Learn Batch 5).** `src/screens/learn/__tests__/lightContrast.test.ts` bans raw 100–500 Tailwind colours for text/decoration, inline hex in `style=`, dark `bg-slate-*` panels/tracks and `text-white` on a violet button across `src/screens/learn/`, `src/features/{feedback,learn,notebook,pronunciation}/`, `Learn.tsx` and `MicroDrillModal.tsx`; use `text-ink*`, `text-{action,progress,reward,correction,info,streak}-text`, `bg-*-soft` + `border-hairline`, `bg-track`, `surface-recessed`, and `text-action-ink` on `bg-action`/gradient buttons (light mode turns `text-white` dark). The three pronunciation cards are allowlisted by name and `FeedbackExperience.tsx`'s pronunciation block is fenced by `lint:pronunciation-start/end` markers — keep the markers around it. `tokenContrast.test.ts` holds every `-text` token to AA in both themes (`--info-*` is the only token pair added). Severity colours live in `features/feedback/theme/severity.ts` (CSS variables / token classes, never hex); `scoreTone` (theme-aware, same 8/6 thresholds) is for Learn text, `scoreColor` stays for SVG strokes that need a literal colour. Tailwind opacity suffixes (`/70`) do not work on the `var()` token colours — pick a different token instead.
