---
paths:
  - "src/services/notifications/**"
  - "src/features/notifications/**"
  - "scripts/scheduledJobs/**"
  - ".github/workflows/notifications-*.yml"
  - "src/screens/Unsubscribe.tsx"
---

# Daily nudge, weekly emails, unsubscribe

Known traps for this area. Moved out of the root `CLAUDE.md`; loaded automatically when Claude works with matching files. Keep entries to invariants and traps — history belongs in `verification-log.md` or the spec in `docs/systems/`.

- **Notifications are the retention loop (spec `docs/systems/retention-notifications.md`, backend migration `20261104120000_retention_loop`, applied to production 2026-11-07): hourly `.github/workflows/notifications-streak-and-goal.yml` runs `sendNotifications.ts daily_nudge` and `weekly_report`.** The server now knows the real streak and the coach's recurring mistake through `learner_snapshots`, pushed one-way by `src/services/notifications/learnerSnapshot.ts` (never read back; deliberately not `profiles.streak_days`, which stays out of the client grant for the leaderboards). The decision and copy are pure, tested modules in `scripts/scheduledJobs/retention/` — change wording or rules there, never in SQL (the RPCs only gather facts). **At most one daily nudge per learner per local day** (`notif_type='daily_nudge'` + `variant`); never add a second nudge type with its own daily claim. "Practised today", "streak ends" and send times all use the learner's local day (`timezone`/`local_date` on the candidate, matching `src/lib/localDay.ts`) — never a UTC day. Every link carries `utm_source=nudge` tags read into `notification_opened`; a new deep link needs a route that opens the exact thing promised (`/fix/:skillId` closes the intervention loop like Learn's drill). The weekly email settings live only in `email_report_settings` (own row; clients can never read or write the unsubscribe tokens), parent opt-outs in the service-only `email_suppressions`, and `/unsubscribe` is in both `App.tsx` and `PublicRoutes`. `profiles.daily_goal`/`notify_*` stay push-only from the client (`profileSettingsSync.ts`).
