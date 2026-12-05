// Central registry of all localStorage keys. Edit here, not at call sites.
export const STORAGE_KEYS = {
  analytics:      'frenchCoach_v2',
  progression:    'frenchCoach_progression',
  diagnosticSDE:  'frenchCoach_sde',
  topicMastery:   'frenchCoach_topicMastery',
  masteredDrills: 'frenchCoach_masteredDrills',
  // Learn feedback Batch 6c — the milestone "firsts" the teacher has already said (ids only; per account on this device).
  firstsSeen:     'frenchCoach_firstsSeen',
  // Learn feedback Batch 6d — the learner's exam notebook (their own improved answers). LOCAL ONLY, signed-in only:
  // never synced, never logged, never sent to a request body (see domain/learn/notebook/__tests__/notebookPrivacy.test.ts).
  notebook:       'frenchCoach_notebook',
  // Pronunciation Lab — the Lab's one local history (Stages 5–6): sound-family observations, the tricky-words table and the
  // monthly-check results (no audio, no sentence text). Account-scoped, LOCAL ONLY: never synced, never in a request body or an analytics property
  // (see features/pronunciation/__tests__/labStorePrivacy.test.ts).
  pronunciationLab: 'frenchCoach_pronunciationLab',
  // Pronunciation Lab "then and now" — only a count and a start day for the learner's own kept recordings (the audio itself is
  // IndexedDB, services/takeTimeline/takeStore.ts), so the screen can say honestly when the browser cleared them. Account-scoped,
  // LOCAL ONLY (see features/pronunciation/__tests__/takeTimelinePrivacy.test.ts).
  takeTimeline: 'frenchCoach_takeTimeline',
  // Junior track (Batch 3A) — the learner's track and Junior progress. Account-scoped (not device-scoped), local only:
  // never synced, never part of a Session/XP/mastery write (see domain/junior/__tests__/juniorIsolation.test.ts).
  learnerTrack:   'frenchCoach_learnerTrack',
  junior:         'frenchCoach_junior',
  // IB DP French B (ibdp §2, §10): the exam programme and the learner's level + exam session. Account-scoped, local only, never synced.
  examProgramme:  'frenchCoach_examProgramme',
  ibdpProfile:    'frenchCoach_ibdpProfile',
  // HL oral extracts the learner pasted. Account-scoped, local only, never synced.
  ibdpExtracts:   'frenchCoach_ibdpExtracts',
  // The Paper 1 writing studio's one draft (task, text type, text, time spent). Account-scoped, local only, never synced.
  ibdpPaper1Draft: 'frenchCoach_ibdpPaper1Draft',
  darkMode:       'frenchCoach_darkMode',
  // Sound effects on/off (Profile → Sound effects). A device preference like darkMode: raw 'true'/'false', default on.
  soundEnabled:   'frenchCoach_soundEnabled',
  aiEngine:       'frenchCoach_aiEngine',
  difficulty:     'frenchCoach_difficulty',
  // docs (Learn adaptive difficulty) §6.4/§16 Stage 10 — replaces `difficulty`
  // as the learner-facing control on the adaptive path. `difficulty` itself is
  // left in place for one release (rollback safety) and is still read once by
  // aimFromMigratedTier() as the seed when no `aim` value exists yet.
  aim:            'frenchCoach_aim',
  // learn-marking §8 — the learner's marking level (A1 · A2 · exam · B1 · B2),
  // identity-scoped, raw string. Never sent to the backend.
  markingLevel:   'frenchCoach_markingLevel',
  dailyGoal:      'frenchCoach_dailyGoal',
  roadmap:        'frenchCoach_roadmap',
  vault:          'frenchCoach_vault',
  contentCache:   'frenchCoach_questions_v1',
  // Daily News (daily-news §5): the learner's chosen story level (a2 · b1 · b2), identity-scoped.
  newsLevel:      'frenchCoach_newsLevel',
  // Retired with the AI-written edition (2026-11-11): removed once on the next visit to the news screen.
  legacyNewsCache: 'frenchCoach_dailyNews',
  // ── Coach MVP ──────────────────────────────────────────────────────────────
  coachEvidence:       'frenchCoach_coachEvidence',
  coachBeliefs:        'frenchCoach_coachBeliefs',
  coachRecommendation: 'frenchCoach_coachRecommendation',
  coachGoals:          'frenchCoach_coachGoals',
  // ── Phase 2: evidence-driven belief accumulator state ─────────────────────
  coachBeliefState:    'frenchCoach_coachBeliefState',
  // ── Coach profile and decision engine ──────────────────────────────────────
  coachProfile:        'frenchCoach_coachProfile',
  coachDailyPlan:      'frenchCoach_coachDailyPlan',
  coachWeeklyReview:   'frenchCoach_coachWeeklyReview',
  // ── Coach intervention loop (recurring-grammar drills) ──────────────────────
  coachProblems:              'frenchCoach_coachProblems',
  coachInterventions:         'frenchCoach_coachInterventions',
  coachInterventionOutcomes:  'frenchCoach_coachInterventionOutcomes',
  // Coach recommendation outcome log (domain/coachOutcomes/): which Home moves were shown, followed and what changed.
  // Ids and numbers only. Account-scoped, LOCAL ONLY (not in learner_state; no reader yet).
  coachOutcomeLog:            'frenchCoach_coachOutcomeLog',
  // Why the latest counted Exam Sims lost marks (domain/coachLosses/): reason codes and counts only. Account-scoped, LOCAL ONLY.
  coachExamLosses:            'frenchCoach_coachExamLosses',
  // ── Session cloud sync ────────────────────────────────────────────────────────
  syncedSessionIds:   'frenchCoach_syncedSessionIds',
  pendingSyncSessionIds: 'frenchCoach_pendingSyncSessionIds',
  // ── Coach evidence cloud sync ─────────────────────────────────────────────────
  syncedEvidenceIds:  'frenchCoach_syncedEvidenceIds',
  // ── First-login migration ─────────────────────────────────────────────────────
  migrationV1:        'frenchCoach_migration_v1',
  // ── Weekly review seen state ──────────────────────────────────────────────────
  coachWeeklyReviewSeen: 'frenchCoach_weeklyReviewSeen',
  // ── Feature interest tracking (for prioritising gated features) ───────────────
  featureInterest: 'frenchCoach_featureInterest',
  // ── S10 examiner-simulation session engine ────────────────────────────────────
  examTranscripts:  'frenchCoach_examTranscripts',
  examConductLogs:  'frenchCoach_examConductLogs',
  // ── Exam scoring reliability §D: resume-on-reload marker ──────────────────────
  examPendingScoreSessionId: 'frenchCoach_examPendingScoreSessionId',
  // ── Exam overhaul W7: mid-exam (running-phase) resume-on-reload snapshot ──────
  examRunningSession: 'frenchCoach_examRunningSession',
  // ── Guest mode (local-only auth bypass) ────────────────────────────────────────
  guestMode: 'frenchCoach_guestMode',
  // ── Feature flag runtime overrides (Phase 0.1) ─────────────────────────────────
  featureFlagOverrides: 'frenchCoach_featureFlagOverrides',
  // ── Tier-1 local-only product metrics (Phase 2 Slice 5) ────────────────────────
  localCounters: 'frenchCoach_localCounters',
  // ── Product analytics bookkeeping: last-open day, firsts, identified user ──────
  analyticsState: 'frenchCoach_analyticsState',
  // ── Phase 3 Slice E: spaced re-exposure review pool ─────────────────────────────
  reviewPool: 'frenchCoach_reviewPool',
  // ── Pronunciation history cloud sync (accent-analyzer plan §13, D3) ──────────────
  pronunciationHistory:          'frenchCoach_pronunciationHistory',
  syncedPronunciationIds:        'frenchCoach_syncedPronunciationIds',
  pendingSyncPronunciationIds:   'frenchCoach_pendingSyncPronunciationIds',
  // ── XP ledger cloud sync (social layer plan §1.3, §2.2, §5) ───────────────────────
  xpEventLog:              'frenchCoach_xpEventLog',
  syncedXpEventIds:        'frenchCoach_syncedXpEventIds',
  pendingSyncXpEventIds:   'frenchCoach_pendingSyncXpEventIds',
  // ── Emoji Master personal bests (versioned payload) ─────────────────────────────
  emojiMasterBests: 'frenchCoach_emojiMasterBests',
  // ── Emoji Master word collection (versioned payload; local only, no XP) ──────────
  emojiMasterWords: 'frenchCoach_emojiMasterWords',
  // ── Rapid Fire personal bests per word set (versioned payload; never XP, never synced) ──
  rapidFireBests: 'frenchCoach_rapidFireBests',
  // ── Word Drop personal bests + last settings (a game for its own sake: no XP, no Session) ────
  wordDropBests: 'frenchCoach_wordDropBests',
  // ── Dictée (listen and type) bests, last setup, lines to practise again (a game for its own sake: no XP, no Session) ────
  dictee: 'frenchCoach_dictee',
  // ── Verb Gym (conjugation drills) bests, last setup, (verb, tense) pairs to practise again, per-tense tallies (a game for its own sake: no XP, no Session) ────
  verbGym: 'frenchCoach_verbGym',
  // ── Answer Builder (build a developed answer, then say it): setup used last, answers built, recent prompts, which parts tripped the learner (a game for its own sake: no XP, no Session, no mark) ────
  answerBuilder: 'frenchCoach_answerBuilder',
  // ── Gender Detective (noun-ending rules): bests, last setup, words to practise again, how each rule is going (a game for its own sake: no XP, no Session) ────
  genderDetective: 'frenchCoach_genderDetective',
  // ── Number Blitz (hard French numbers): bests, last setup, numbers to practise again, how each kind is going (a game for its own sake: no XP, no Session) ────
  numberBlitz: 'frenchCoach_numberBlitz',
  // ── Sentence Rebuilder bests, last setup and sentences mastered (a game for its own sake: no XP, no Session) ────
  sentenceRebuilder: 'frenchCoach_sentenceRebuilder',
  // ── Boss Battle personal records (versioned payload): stars and bests per boss. LOCAL ONLY — a fight writes no XP,
  // Session, mastery or evidence (see features/bossBattle/__tests__/noAppStateWrites.test.ts).
  bossBattle: 'frenchCoach_bossBattle',
  // ── Question Detective: ladder rungs, mix-ups, solved cases, bests. LOCAL ONLY — no XP, no Session. ──
  questionDetective: 'frenchCoach_questionDetective',
  // ── Classe Live (docs/systems/classe-live.md): this phone's seat in a live game (game id, player id and the
  // player's secret, so a refresh or a locked screen rejoins as the same player). DEVICE-SCOPED: a player has no account.
  classeLiveSeat: 'frenchCoach_classeLiveSeat',
  // ── Classe Live host: the last game setup (timers, question count, names) — nothing about players.
  classeLiveHost: 'frenchCoach_classeLiveHost',
  // ── Shop economy: mint queue + provisional balance cache (Shop plan §14.1, §14.7) ──
  pendingMintQueue:      'frenchCoach_pendingMintQueue',
  shopBalanceCache:      'frenchCoach_shopBalanceCache',
  shopInventoryCache:    'frenchCoach_shopInventoryCache',
  // ── Leagues (daily-challenge-and-leagues §3.6): the last finished week whose
  // promoted/demoted/stayed card this account has dismissed (a week key, nothing else).
  leagueOutcomeSeen: 'frenchCoach_leagueOutcomeSeen',
  // ── Friend Duels Phase 2: claim-recovery checkpoints, keyed by duelId ────────────
  // (plural — multiple duels can be in flight at once; see duelsService.ts for the
  // full rationale)
  duelPendingClaims: 'frenchCoach_duelPendingClaims',
  // ── League Power prerequisite (plan i-am-implementing-phase-hashed-karp.md,
  // Part A4): persisted claimed-state for Challenges.tsx's weekly-challenge
  // claim button, closing the unbounded re-click XP exploit.
  claimedChallengeIds: 'frenchCoach_claimedChallengeIds',
  // ── Phase 4: Shadowing Mode — local history, cloud sync, and preferences ────────
  shadowingHistory:              'frenchCoach_shadowingHistory',
  syncedShadowingIds:            'frenchCoach_syncedShadowingIds',
  pendingSyncShadowingIds:       'frenchCoach_pendingSyncShadowingIds',
  shadowingDetailedFeedback:     'frenchCoach_shadowingDetailedFeedback',
  // ── progressionService "needs cloud sync" dirty flag (was a bare literal) ───────
  needsSync:                     'frenchCoach_needsSync',
  // ── Phase 4.3: notification preferences (push-only mirror to profiles) ──────────
  notifyStreak:                  'frenchCoach_notifyStreak',
  notifyDailyGoal:               'frenchCoach_notifyDailyGoal',
  // ── Learn speaking log: per-answer flow measurements (local only) ───────────────
  speakingLog:                   'frenchCoach_speakingLog',
  // ── Fluency trainer: finished 4-3-2 drills (numbers only, local only) ─────────
  fluencyDrills:                 'frenchCoach_fluencyDrills',
  // ── Exam guide: opened once (auto-opens before the first Exam Sim until then) ───
  examGuideSeen:                 'frenchCoach_examGuideSeen',
  // ── Exam Hub (/exam/hub): the learner's own ticks on its checklist (ids only, local only, per account) ──
  examHubChecklist:              'frenchCoach_examHubChecklist',
  // ── Learner model (docs/systems/learner-model.md): per-skill decayed Beta stats.
  //    Account-scoped slice of AppState; synced only as learner_state `skill_model`.
  learnerModel:                  'frenchCoach_learnerModel',
  // This browser's id for its own learner-model bucket (device-scoped, never synced on its own).
  learnerModelDevice:            'frenchCoach_learnerModelDevice',
  // ── In-app Resources & Library: last opened guides/reference pages (account-scoped, local only) ──
  recentResources:               'frenchCoach_recentResources',
} as const;

export type StorageKey = typeof STORAGE_KEYS[keyof typeof STORAGE_KEYS];

// ── Identity-scoped storage (auth overhaul plan §5/§6) ──────────────────────
// Device-scoped keys are never namespaced by identity — shared across whoever
// uses this browser. Everything else defaults to `${base}::${identity}`.
const DEVICE_SCOPED = new Set<string>([
  STORAGE_KEYS.darkMode,
  STORAGE_KEYS.soundEnabled,
  STORAGE_KEYS.aiEngine,
  STORAGE_KEYS.contentCache,
  STORAGE_KEYS.legacyNewsCache,
  STORAGE_KEYS.guestMode,
  STORAGE_KEYS.featureFlagOverrides,
  STORAGE_KEYS.featureInterest,
  STORAGE_KEYS.localCounters,
  STORAGE_KEYS.analyticsState,
  STORAGE_KEYS.learnerModelDevice,
  STORAGE_KEYS.classeLiveSeat,
]);

/**
 * Keys that were being read/written through raw `localStorage` (bare, unscoped)
 * before the identity-scoping fix, so an account that signed in before that
 * change has its data sitting at the bare key with no `::identity` copy. The
 * v1 scope-claim marker is already set for those identities, so
 * prepareStorageScope's main copy loop is skipped for them — these keys need
 * a one-shot re-copy gated on a separate v2 marker. Additive/idempotent, same
 * as the v1 copy.
 */
const V2_REMIGRATION_KEYS: readonly string[] = [
  STORAGE_KEYS.analytics,
  STORAGE_KEYS.progression,
  STORAGE_KEYS.roadmap,
  STORAGE_KEYS.diagnosticSDE,
  STORAGE_KEYS.topicMastery,
  STORAGE_KEYS.needsSync,
];

let activeScope: string | null = null;

/** Pure in-memory assignment — no I/O, safe to call from anywhere. */
export function setStorageScope(identity: string): void {
  activeScope = identity;
}

/** The identity the active scope is namespaced to, or null pre-scope-set. */
export function getStorageScope(): string | null {
  return activeScope;
}

/**
 * True only for a real signed-in account's scope — not `guest`, and not an
 * unset scope. Data that must never be left behind for the next guest on a
 * shared device (the notebook) is written only when this holds.
 */
export function isAccountScope(): boolean {
  return activeScope !== null && activeScope !== 'guest';
}

/**
 * Optional sink for storage-write failures (quota exceeded, storage
 * unavailable). Registered by the app at init (wired to telemetry) so a
 * silent degrade becomes visible in Sentry instead of vanishing. storage.ts
 * itself never imports telemetry — keeps this low-level module dependency-free
 * and testable without Sentry.
 */
type StorageErrorReporter = (err: unknown, context: { key: string; op: 'set' | 'setRaw' | 'remove' }) => void;
let reportStorageError: StorageErrorReporter = () => {};

export function setStorageErrorReporter(reporter: StorageErrorReporter): void {
  reportStorageError = reporter;
}

/**
 * The actual localStorage key a given base resolves to under the active scope.
 * Exported so cross-tab `storage` event handlers can compare `event.key`
 * against the real (`::identity`-suffixed) key that writes produce.
 */
export function scopedKey(base: string): string {
  if (activeScope === null || DEVICE_SCOPED.has(base)) return base;
  return `${base}::${activeScope}`;
}

/**
 * True when a `storage` StorageEvent's `key` refers to `base` under the
 * active scope. Handles both the device-scoped (bare) and identity-scoped
 * (`base::identity`) cases.
 */
export function matchesScopedKey(eventKey: string | null, base: string): boolean {
  return eventKey !== null && eventKey === scopedKey(base);
}

/**
 * Effectful — must only be called from an effect (never render/a lazy
 * initializer). Implements the ownership-aware legacy/guest copy rules
 * (plan §6, rules 1 and 2). Additive-only: never deletes a source key, and
 * every individual key copy is idempotent (skips keys already present at
 * the destination), so a crash mid-loop is always safe to retry.
 */
export function prepareStorageScope(identity: string): void {
  const claimMarkerKey = `frenchCoach_scopeClaimed::${identity}`;
  const v2MarkerKey = `frenchCoach_scopeClaimed_v2::${identity}`;
  const v1Claimed = localStorage.getItem(claimMarkerKey) === 'true';
  const v2Claimed = localStorage.getItem(v2MarkerKey) === 'true';
  if (v1Claimed && v2Claimed) return;

  const legacyRecord = (() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.migrationV1);
      return raw === null ? null : (JSON.parse(raw) as { userId?: string } | null);
    } catch {
      return null;
    }
  })();

  const legacyOwner = legacyRecord?.userId ?? null;

  // Rule 1: no recorded owner — legacy pool belongs to guest.
  // Rule 2: a recorded owner — legacy pool belongs only to that specific account.
  const shouldClaimLegacy =
    (legacyOwner === null && identity === 'guest') || legacyOwner === identity;

  // The set of bare keys to copy into ::identity. On a first-ever claim
  // (v1 marker absent) this is every scoped key. For an identity that
  // already claimed under v1 but not v2, it's only the keys that used to be
  // written bare through raw localStorage (see V2_REMIGRATION_KEYS) — their
  // ::identity copies were never made because those services bypassed the
  // scoped API when the v1 claim ran.
  const basesToCopy = v1Claimed ? V2_REMIGRATION_KEYS : Object.values(STORAGE_KEYS);

  if (shouldClaimLegacy) {
    for (const base of basesToCopy) {
      if (DEVICE_SCOPED.has(base)) continue;
      const destKey = `${base}::${identity}`;
      if (localStorage.getItem(destKey) !== null) continue;
      const legacyValue = localStorage.getItem(base);
      if (legacyValue === null) continue;
      try {
        localStorage.setItem(destKey, legacyValue);
      } catch {
        // quota exceeded or storage unavailable — degrade silently, never throw
      }
    }
  }

  try {
    localStorage.setItem(claimMarkerKey, 'true');
    localStorage.setItem(v2MarkerKey, 'true');
  } catch {
    // storage unavailable — next load safely retries, every copy is idempotent
  }
}

/**
 * True if this identity has never had any identity-scoped key written on
 * this device yet — the trigger condition for plan §6 rule 3 (guest → a
 * real account's first sign-in).
 */
export function hasNoScopedDataYet(identity: string): boolean {
  return Object.values(STORAGE_KEYS).every(
    (base) => DEVICE_SCOPED.has(base) || localStorage.getItem(`${base}::${identity}`) === null,
  );
}

/**
 * Additive-only, idempotent copy of every identity-scoped key from ::guest
 * into ::identity (plan §6 rule 3). Never deletes the ::guest source. The
 * caller (AppContext's hydrateFromCloud) is responsible for only invoking
 * this on a real account's first resolution — see hasNoScopedDataYet.
 */
export function copyGuestScopeToIdentity(identity: string): void {
  for (const base of Object.values(STORAGE_KEYS)) {
    if (DEVICE_SCOPED.has(base)) continue;
    const destKey = `${base}::${identity}`;
    if (localStorage.getItem(destKey) !== null) continue;
    const guestValue = localStorage.getItem(`${base}::guest`);
    if (guestValue === null) continue;
    try {
      localStorage.setItem(destKey, guestValue);
    } catch {
      // quota exceeded or storage unavailable — degrade silently, never throw
    }
  }
}

/**
 * JSON-safe localStorage read. Returns `fallback` on missing key, corrupt JSON,
 * or any storage error — never throws, never white-screens on boot.
 */
export function storageGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(scopedKey(key));
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * JSON-safe localStorage write. Silently ignores quota errors.
 */
export function storageSet(key: string, value: unknown): void {
  try {
    localStorage.setItem(scopedKey(key), JSON.stringify(value));
  } catch (err) {
    // quota exceeded or storage unavailable — degrade silently, never throw,
    // but surface it so a silent persistence failure is visible.
    reportStorageError(err, { key, op: 'set' });
  }
}

/**
 * JSON-safe localStorage write for non-JSON string values (e.g. 'true'/'false').
 */
export function storageSetRaw(key: string, value: string): void {
  try {
    localStorage.setItem(scopedKey(key), value);
  } catch (err) {
    reportStorageError(err, { key, op: 'setRaw' });
  }
}

export function storageRemove(key: string): void {
  try {
    localStorage.removeItem(scopedKey(key));
  } catch (err) {
    reportStorageError(err, { key, op: 'remove' });
  }
}
