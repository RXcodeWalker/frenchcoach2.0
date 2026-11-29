# "You in September vs you now" — plan (no code yet)
Owner decisions in force: device-only, behind the speaking consent gate, account-scoped like the notebook, feedback only (ADR 0010, 0005).
## 1. Which takes are kept
- **Only scripted Lab sentence takes**: `LabPractice` sentence takes and the Monthly check's fixed benchmark sentences, and only when the check was not refused (`take.refused === null`). Never word drills, Learn free answers (Lab D1), exam audio (memory-only by design) or anything from a guest.
- **Identity = the sentence's normalised text** (`sentenceKey`: NFC, case/apostrophe fold). Practice sentences are picked at random from model answers, so they rarely repeat; the Monthly check's fixed set is the backbone ("first check = where you started"). See risk 1.
- **Per sentence:** one take per local day (latest wins), at most **6**: the *first ever* (pinned, never dropped), the latest, and 4 thinned to stay spread over time (drop the take whose neighbours are closest in time). **Per account:** 12 sentences (least recently practised leaves first), **8 MB**, clips ≤ 20 s. Over a cap → oldest unpinned first. A failed write (quota) is swallowed; practice carries on.
- **Retention:** until the learner deletes it (per sentence or "delete all"), account deletion, or the browser evicts it. No time expiry; the first take is the point.
- Stored is the recorder's compressed blob (`captured.blob`, ~6 KB/s), not the 16 kHz WAV sent to Azure (~32 KB/s). No score, count, colour or Azure payload is stored, so nothing can be shown as a verdict.
## 2. Storage design and the rule-4 exception
- Rule 4 covers existing app data in `AppContext`. This is new data with one reader, and the repo already has the exception: `labStore`, `speakingLog`, `fluencyDrills` (own stores) and `savedAnswers` (audio in IndexedDB). **Don't route it through the reducer**: it buys nothing here (no cross-tab hydrate, no other reader) and an index in two places can dangle when the browser evicts one. The exception, stated once in `pronunciation.md`: *one account-scoped IndexedDB store holds metadata + blob in one row, read async by one screen.*
- Own DB `frenchcoach-takes`, not `frenchcoach-offline` v2: `savedAnswers` opens v1 and would throw VersionError.
- Row: `{id, scope(userId), sentenceKey, text, day(localDay), durationSec, bytes, mime, blob}`. Every call checks `isAccountScope()` and filters on the active scope: **a guest writes and reads nothing** (the backend is never opened).
- Tiny account-scoped localStorage marker `takeTimeline` `{keptSince, count}` exists only for honest eviction: marker says N>0, IndexedDB has 0 → "Your earlier recordings are no longer on this device; your browser cleared them." Also `navigator.storage.persist()` on first save (best-effort).
- Saves happen only inside the already `SpeakingConsentGate`d record controls; `keepTake` also refuses when `consentStatus === 'pending'`. The screen is wrapped in the gate too (a pending account sees the notice, not the audio).
- Never synced, never in a request body/FormData, `learner_state`, analytics, Sentry or logs. Sign-out only changes the scope key (hides); account deletion erases (Q1).
## 3. UI entry points
1. **Lab home** (`/learn/sounds`, `SoundsHome`): "You, then and now" card, shown only when a sentence has takes on ≥ 2 days; else a one-line hint. Opens `/learn/sounds/then-and-now` (lazy screen, in `SCREEN_PATHS`, same `pronunciationLab` flag gate).
2. **Monthly check results**: "Hear your first check next to this one", the strongest moment for the proof.
3. Screen: per sentence, earliest vs latest (picker for the others), dated "14 September" / "Today", ▶ each, "Play both" (A then B via `clipPlayer.playClip`), delete. Copy: "Kept on this device only, not backed up. Clearing browser data, or a long break on some phones, can remove it." No counts, colours, "better/improved"/"score" (copy test); a line that rooms and microphones differ.
## 4. Files, in order
1 `domain/pronunciation/lab/takeTimeline.ts` (+test): `sentenceKey`, `addTakeMeta`, `thinTakes`, `pickPair`, caps. 2 `services/takeTimeline/takeStore.ts` (IDB + memory backend, scope, caps, `deleteTakesFor`) (+test). 3 `storage.ts`: marker key. 4 `accountService.deleteMyAccount` (+test). 5 `features/pronunciation/keepTake.ts`, called from `LabPractice.stopRecording` and `MonthlyCheck` (sentence takes, refused null). 6 `thenNowCopy.ts`, `ThenAndNow.tsx`, `useTakeTimeline`, route + `screens.ts`, `SoundsHome` card, MonthlyCheck link. 7 telemetry event. 8 privacy test. 9 docs: `pronunciation.md` (+ exception), `data-sync.md` ("never add to `learner_state`"), `docs/plans/pronunciation-lab.md`, `verification-log.md`.
## 5. Tests
- Pure: one per day, thinning keeps first + latest + spread, caps, `pickPair` needs ≥ 2 days, `sentenceKey` folds.
- Store (memory backend, like `setSavedAnswerBackend`): account A vs B isolation; **guest → backend never called, list empty**; refused take not stored; quota error swallowed; byte cap evicts oldest unpinned; marker + empty IDB → eviction notice.
- `deleteMyAccount`: rows and marker gone after a successful erase; a failed erase leaves them; unknown `userId` falls back to `getStorageScope()`.
- `takeStorePrivacy.test.ts` (copy `notebookPrivacy`/`labStorePrivacy`): not named in `services/sync`, `services/api`, skill-context builders, telemetry; no `fetch`/`FormData`/`console.`/`track(` in its files; reader allow-list; key account-scoped (not `DEVICE_SCOPED`). `labIsolation` already covers the domain file.
- Component: two takes on different days → two ▶ + "Play both"; pending consent → notice, no audio; copy lint. `LabPractice.test`: one save per accepted sentence take, none for drills/refused/guest.
- Done-when: `npm run typecheck`, `npm test`, `npm run lint` pass.
## 6. PostHog retention event
`then_now_played`: `gap_days` (number), `source` (`lab_home|monthly_check`), `sentences_kept` (count). Declared in `TelemetryEvent` + `DECLARED_PROPS`; fires on the first ▶ of a pair per visit (a few per user per month, so not breadcrumb-only). Never a sentence, key or text.
## 7. Risks
1. **Pairs will be rare**: practice sentences are random, so without a nudge the screen stays empty for months. Mitigate: Monthly check backbone + a Today-plan "say this one again" step for sentences whose oldest take is ≥ 14 days old (Q3).
2. **Eviction**: Safari/iOS clears script-written storage after ~7 days unused unless installed; Chrome can evict under pressure. `persist()` and honest copy can't prevent it: the feature can vanish for the learners who most need it.
3. Not a fair measure (other room, mic, phone; they may sound *worse*). No verdict or ranking, and latest-per-day rather than best-of, so it isn't cherry-picked proof.
4. iOS `decodeAudioData` of stored mp4/opus: verify on a real phone before shipping.
5. Shared devices: scope-filtered, but audio sits in the browser profile, hence delete-all. Size: 12×6×~50 KB ≈ 3.6 MB typical.
## 8. Open owner questions
Q1 Sign-out: hide (recommended; erasing kills "September") or erase? Q2 First take forever (default) or ≤ 12 months? Q3 Build the Today-plan revisit nudge now or later? Q4 Guardian consent flips to pending: hide only (default) or erase audio? Q5 Accept "no backup/export" (an export would break "never leaves the device")?
## 9. Size
M: ~11 files (4 new modules, 1 screen, ~6 edits), ≈ 700 lines with ≈ 350 of tests, one focused session; only the iOS decode check needs a real phone.
