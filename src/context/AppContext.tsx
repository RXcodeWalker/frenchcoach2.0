import { createContext, useContext, useReducer, useEffect, useRef, useState, useCallback, type Dispatch, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import type { UserProfile, Achievement, Session, XPAnimation, GemAnimation, SkillProfile, ActiveSession, TopicMasteryEntry, AIEngine, DifficultyTier } from '../types';
import type { XpSource } from '../types/social';
import { DEFAULT_DIFFICULTY } from '../utils/difficultyConfig';
import type { Aim } from '../domain/learn/selection/sessionTarget';
import { aimFromMigratedTier } from '../domain/learn/selection/sessionTarget';
import { DEFAULT_MARKING_LEVEL, isMarkingLevel, type MarkingLevel } from '../domain/learn/marking/markingLevel';
import { normalizeTopicMasteryAll } from '../features/learn/topicAverage';
import { ACHIEVEMENT_DEFINITIONS } from '../data/achievements';
import { validateAchievementRegistry } from '../data/achievements';
import { getStats } from '../services/analytics/analyticsService';
import { getProgressionState, awardGemsForXP, levelFor, setProgressionData, reconcileTotalFromLedger } from '../services/progression/progressionService';
import { getMyAllTimeXp } from '../services/social/leaderboardService';
import { getSkillProfile } from '../services/coaching/diagnosticEngine';
import { STORAGE_KEYS, storageGet, storageSet, storageSetRaw, scopedKey, matchesScopedKey, hasNoScopedDataYet, copyGuestScopeToIdentity, isAccountScope, storageRemove } from '../services/persistence/storage';
import {
  DEFAULT_EXAM_PROGRAMME, parseExamProgramme, parseIbdpProfile, type ExamProgramme, type IbdpProfile,
} from '../features/ibdp/profile';
import {
  DEFAULT_LEARNER_TRACK, parseLearnerTrack, parseJuniorState, startMission, recordTurn, finishMission, markDemoSeen,
  type LearnerTrack, type JuniorState, type JuniorTurnRecord, type PatternStep,
} from '../domain/junior/state';
import { parseNotebook, upsertEntry, type NotebookDraft, type NotebookEntry } from '../domain/learn/notebook/notebook';
import { useAuth } from './AuthContext';
import { pushProgressionToCloud, pullProgressionFromCloud, mergeProgressionData, cloudDiffersFromMerged, markNeedsSync } from '../services/sync/progressionSync';
import { hydrateSessionsFromCloud, pushSessionToCloud, backfillSessionsToCloud, flushPendingQueue } from '../services/sync/sessionSync';
import { hydrateCoachFromCloud, backfillEvidenceToCloud, pushPendingEvidence } from '../services/sync/coachSync';
import { hydratePronunciationFromCloud, backfillPronunciationToCloud, flushPendingPronunciationQueue } from '../services/sync/pronunciationSync';
import { syncSpeakingLog } from '../services/sync/speakingLogSync';
import { hydrateLearnerState, pushLearnerState } from '../services/sync/learnerStateSync';
import { hydrateXpEventsFromCloud, backfillXpEventsToCloud, flushPendingXpEventQueue } from '../services/social/xpLedger';
import { getXpEventLog } from '../services/social/xpLedgerStorage';
import { getEconomySnapshot } from '../services/shop/shopService';
import { flushMintQueue } from '../services/shop/mintQueue';
import { getEvidenceEvents, onEvidenceAppended } from '../services/coach/coachStorage';
import { observationsFromEvents } from '../services/coach/skillObservations';
import { loadOrBootstrapLearnerModel, parseStoredLearnerModel, getLearnerModelDeviceId, reviewItemLookup, writeLearnerModel } from '../services/learnerModel/learnerModelStore';
import { applyObservations, examObservations } from '../domain/learnerModel/update';
import type { LearnerModelState, SkillObservation } from '../domain/learnerModel/types';
import { isMigrationNeeded, markMigrationComplete, runMigration, type MigrationPhase, type MigrationRecord } from '../services/sync/migrationService';
import { pushProfileSettingsToCloud } from '../services/sync/profileSettingsSync';
import { getNotificationPreferences } from '../services/notifications/notificationPreferences';
import * as Sentry from '@sentry/react';

interface AppState {
  profile: UserProfile;
  achievements: Achievement[];
  recentSessions: Session[];
  xpAnimations: XPAnimation[];
  gemAnimations: GemAnimation[];
  showXPModal: boolean;
  lastXPGained: number;
  lastGemsGained: number;
  soundEnabled: boolean;
  darkMode: boolean;
  skillProfile: SkillProfile;
  focusedSkillId: string | null;
  masteredDrills: string[];
  /** Milestone ids the teacher has already said (Learn feedback Batch 6c); never said twice. */
  firstsSeen: string[];
  /**
   * The learner's exam notebook (Learn feedback Batch 6d). Local only and
   * signed-in only: a guest's slice is always empty, and no sync module, request
   * body or log may read it.
   */
  notebook: NotebookEntry[];
  /** Junior track (Batch 3A): which learner experience this account is on. */
  learnerTrack: LearnerTrack;
  /** Which exam programme an exam-track learner practises (IB DP French B is separate from 0520, ADR 0019). Local only. */
  examProgramme: ExamProgramme;
  /** The IB learner's level and exam session; `null` until chosen. Local only, never synced. */
  ibdpProfile: IbdpProfile | null;
  /**
   * Junior progress (scaffold steps, stickers, unlocks, the resumable mission, the
   * playtest tally). Local only. Junior writes no Session, XP, mastery, Learn
   * evidence or IGCSE data — nothing here may reach those.
   */
  junior: JuniorState;
  lastUnlockedAchievement: Achievement | null;
  newLevelReached: string | null;
  activeSession: ActiveSession | null;
  topicMastery: Record<string, TopicMasteryEntry>;
  justMasteredTopic: string | null;
  preferredEngine: AIEngine;
  selectedDifficulty: DifficultyTier;
  /** docs §6/§6.4/§16 Stage 10 — replaces DifficultyTier as the learner control on the adaptive path. */
  aim: Aim;
  /** learn-marking §8 — the Learn marking level. Device-only: never sent, never synced. */
  markingLevel: MarkingLevel;
  dailyGoal: number;
  /**
   * The per-skill learner model (docs/systems/learner-model.md). Written only by
   * RECORD_SKILL_OBSERVATIONS (Learn evidence, via the appendEvidenceEvents
   * listener), ADD_SESSION (counted Exam Sim area marks) and HYDRATE_LEARNER_MODEL
   * (cloud merge / another tab). Readers switch to it one flag at a time.
   */
  learnerModel: LearnerModelState;
}

export const DAILY_GOAL_MIN = 1;
/** Free tier allows 3 AI-marked Learn answers per account per day (LEARN_ANSWERS_PER_DAY), so a higher goal is unreachable. */
export const DAILY_GOAL_MAX = 3;
const DAILY_GOAL_DEFAULT = 3;

function clampDailyGoal(value: number): number {
  return Math.min(Math.max(Math.round(value), DAILY_GOAL_MIN), DAILY_GOAL_MAX);
}

/** Phase 4 plan §4.6 — unlike darkMode/selectedDifficulty's raw string reads,
 * dailyGoal is a free-form number, so a corrupted/tampered stored value
 * ("-5", "Infinity", "abc") must be validated before it reaches HeroMission's
 * ring math instead of producing nonsensical UI. */
/** Exported for boot-time-read unit tests only — not part of the app's public surface. */
/** learn-marking §8 — the stored marking level (raw string, identity-scoped); anything unknown reads as Exam standard. */
export function readMarkingLevel(): MarkingLevel {
  const stored = localStorage.getItem(scopedKey(STORAGE_KEYS.markingLevel));
  return isMarkingLevel(stored) ? stored : DEFAULT_MARKING_LEVEL;
}

export function readDailyGoal(): number {
  const stored = localStorage.getItem(scopedKey(STORAGE_KEYS.dailyGoal));
  if (!stored) return DAILY_GOAL_DEFAULT;
  const raw = Number(stored);
  if (!Number.isFinite(raw) || raw < DAILY_GOAL_MIN) return DAILY_GOAL_DEFAULT;
  return clampDailyGoal(raw);
}

type Action =
  | { type: 'ADD_XP'; amount: number; totalXP: number; totalGems: number; gemGain: number; activeBoosters: { id: string; expiresAt: string; multiplier: number }[]; x?: number; y?: number }
  | { type: 'DISMISS_XP_MODAL' }
  | { type: 'DISMISS_CELEBRATIONS' }
  | { type: 'ADD_SESSION'; session: Session; xpResult: { gain: number; totalXP: number; gemsGain: number; totalGems: number; activeBoosters: { id: string; expiresAt: string; multiplier: number }[] }; newUnlockedAchievementIds: string[]; newLevelName: string; xpAnimX?: number; xpAnimY?: number }
  | { type: 'UNLOCK_ACHIEVEMENT'; achievementId: string }
  | { type: 'SET_ECONOMY'; balance: number; inventory: Record<string, number> }
  | { type: 'SET_PROFILE'; profile: UserProfile }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'TOGGLE_DARK_MODE' }
  | { type: 'REMOVE_XP_ANIMATION'; id: string }
  | { type: 'REMOVE_GEM_ANIMATION'; id: string }
  | { type: 'UPDATE_SKILL_PROFILE'; skillProfile: SkillProfile }
  | { type: 'SET_FOCUSED_SKILL'; skillId: string | null }
  | { type: 'MARK_DRILL_MASTERED'; drillId: string }
  | { type: 'MARK_FIRSTS_SEEN'; ids: string[] }
  | { type: 'SAVE_NOTEBOOK_ENTRY'; draft: NotebookDraft; now: string }
  /** Cross-tab: another tab already wrote the key, so this only mirrors it (no write). */
  | { type: 'SET_NOTEBOOK'; entries: NotebookEntry[] }
  | { type: 'SET_LEARNER_TRACK'; track: LearnerTrack }
  | { type: 'SET_EXAM_PROGRAMME'; programme: ExamProgramme }
  | { type: 'SET_IBDP_PROFILE'; profile: IbdpProfile | null }
  | { type: 'START_JUNIOR_MISSION'; themeId: string; now: number }
  | { type: 'RECORD_JUNIOR_TURN'; turn: JuniorTurnRecord; patternStep?: PatternStep | readonly PatternStep[] }
  /** The sticker/unlock are chosen by rewards.ts from the theme alone — never from outcomes. */
  | { type: 'FINISH_JUNIOR_MISSION'; themeId: string; stickerId: string; unlockId?: string }
  | { type: 'MARK_JUNIOR_DEMO_SEEN' }
  /** Cross-tab: another tab already wrote the key, so these only mirror it (no write). */
  | { type: 'SET_JUNIOR_STATE'; junior: JuniorState }
  | { type: 'MIRROR_LEARNER_TRACK'; track: LearnerTrack }
  | { type: 'MIRROR_EXAM_PROGRAMME'; programme: ExamProgramme }
  | { type: 'MIRROR_IBDP_PROFILE'; profile: IbdpProfile | null }
  | { type: 'START_SESSION'; session: ActiveSession }
  | { type: 'UPDATE_ACTIVE_SESSION'; session: ActiveSession }
  | { type: 'END_SESSION' }
  | { type: 'UPDATE_TOPIC_MASTERY'; entry: TopicMasteryEntry; justMastered: boolean }
  | { type: 'CLEAR_JUST_MASTERED' }
  | { type: 'SET_AI_ENGINE'; engine: AIEngine }
  | { type: 'SET_DIFFICULTY'; tier: DifficultyTier }
  | { type: 'SET_AIM'; aim: Aim }
  | { type: 'SET_MARKING_LEVEL'; level: MarkingLevel }
  | { type: 'SET_DAILY_GOAL'; goal: number }
  /** learner-model §4.2 — idempotent by observation id. */
  | { type: 'RECORD_SKILL_OBSERVATIONS'; observations: SkillObservation[]; now?: number }
  /** learner-model §4.3 — a merged copy (cloud) or another tab's write; replaces the slice. */
  | { type: 'HYDRATE_LEARNER_MODEL'; model: LearnerModelState; persist?: boolean };

function buildInitialState(): AppState {
  const analytics = getStats();
  const progression = getProgressionState();
  const skillProfile = getSkillProfile();
  const unlockedIds = new Set(progression.achievements);

  const masteredDrills = storageGet<string[]>(STORAGE_KEYS.masteredDrills, []);
  const storedFirsts = storageGet<unknown>(STORAGE_KEYS.firstsSeen, []);
  const firstsSeen = Array.isArray(storedFirsts) ? storedFirsts.filter((id): id is string => typeof id === 'string') : [];

  // Guests never hold a notebook (it would be left behind for the next guest on a shared device).
  const notebook = isAccountScope() ? parseNotebook(storageGet<unknown>(STORAGE_KEYS.notebook, [])) : [];

  // An activeMission older than 24 h is dropped here, silently (parseJuniorState).
  const learnerTrack = parseLearnerTrack(storageGet<unknown>(STORAGE_KEYS.learnerTrack, DEFAULT_LEARNER_TRACK));
  const junior = parseJuniorState(storageGet<unknown>(STORAGE_KEYS.junior, null), Date.now());
  const examProgramme = parseExamProgramme(storageGet<unknown>(STORAGE_KEYS.examProgramme, DEFAULT_EXAM_PROGRAMME));
  const ibdpProfile = parseIbdpProfile(storageGet<unknown>(STORAGE_KEYS.ibdpProfile, null));

  const profile: UserProfile = {
    id: 'local-user',
    username: null,
    total_xp: progression.xp,
    gems: progression.gems,
    current_level: progression.level.name as UserProfile['current_level'],
    streak_days: analytics.streak,
    longest_streak: analytics.streak,
    last_session_date: analytics.recentSessions[0]?.date ?? null,
    sessions_count: analytics.totalSessions,
    total_words_spoken: analytics.totalWords,
    inventory: progression.inventory || {},
    activeBoosters: progression.activeBoosters || [],
    equipped: { avatar: null, frame: null, nameplate: null },
  };

  const recentSessions: Session[] = (analytics.recentSessions ?? []).map(s => ({
    id: s.id,
    mode: s.mode as Session['mode'],
    topicKey: s.topicKey ?? undefined,
    questionText: s.questionText,
    transcript: s.transcript,
    wordCount: s.wordCount,
    score: s.score,
    xpEarned: s.xpEarned ?? 0,
    durationSec: s.durationSec,
    createdAt: s.date,
    practiceOnly: s.practiceOnly,
    examMarks: s.examMarks,
    scoringSessionId: s.scoringSessionId,
  }));

  const achievements = ACHIEVEMENT_DEFINITIONS.map(a => ({
    ...a,
    unlocked: unlockedIds.has(a.id),
  }));

  // darkMode / aiEngine are device-scoped — scopedKey() returns the bare key
  // for them. difficulty / aim are identity-scoped and are written with
  // storageSetRaw (plain strings, not JSON), so they must be read raw through
  // the resolved key — a bare localStorage.getItem here was a read/write
  // mismatch that silently ignored a returning user's saved values.
  const savedDark = localStorage.getItem(scopedKey(STORAGE_KEYS.darkMode));
  // Light is the default theme (Design System v2); dark only when chosen.
  const darkMode = savedDark === 'true';
  // Sound effects are on unless the learner turned them off (device-scoped, like the theme).
  const soundEnabled = localStorage.getItem(scopedKey(STORAGE_KEYS.soundEnabled)) !== 'false';

  const preferredEngine: AIEngine = (localStorage.getItem(scopedKey(STORAGE_KEYS.aiEngine)) as AIEngine | null) ?? 'groq';
  const selectedDifficulty: DifficultyTier = (localStorage.getItem(scopedKey(STORAGE_KEYS.difficulty)) as DifficultyTier | null) ?? DEFAULT_DIFFICULTY;
  // docs §6.4 — one-time migration: an existing `aim` value wins; otherwise
  // seed from the migrated `difficulty` tier (beginner -> comfortable, expert
  // -> push, otherwise balanced). `difficulty` itself is left untouched.
  const storedAim = localStorage.getItem(scopedKey(STORAGE_KEYS.aim)) as Aim | null;
  const aim: Aim = storedAim ?? aimFromMigratedTier(selectedDifficulty);

  // Batch 1c — read-time repair of a legacy fabricated 0 average (no migration).
  const topicMastery = normalizeTopicMasteryAll(storageGet<Record<string, TopicMasteryEntry>>(STORAGE_KEYS.topicMastery, {}));

  return {
    profile,
    achievements,
    recentSessions: recentSessions.slice(0, 20),
    xpAnimations: [],
    gemAnimations: [],
    showXPModal: false,
    lastXPGained: 0,
    lastGemsGained: 0,
    soundEnabled,
    darkMode,
    skillProfile,
    focusedSkillId: null,
    masteredDrills,
    firstsSeen,
    notebook,
    learnerTrack,
    examProgramme,
    ibdpProfile,
    junior,
    lastUnlockedAchievement: null,
    newLevelReached: null,
    activeSession: null,
    topicMastery,
    justMasteredTopic: null,
    preferredEngine,
    selectedDifficulty,
    aim,
    markingLevel: readMarkingLevel(),
    dailyGoal: readDailyGoal(),
    learnerModel: loadOrBootstrapLearnerModel().model,
  };
}

/** learner-model §4.2: fold observations into the slice and persist only when something changed. */
function recordSkillObservations(state: AppState, observations: readonly SkillObservation[], now: number): AppState {
  if (!state.learnerModel || observations.length === 0) return state;
  const next = applyObservations(state.learnerModel, observations, now);
  if (next === state.learnerModel) return state;
  writeLearnerModel(next);
  return { ...state, learnerModel: next };
}

/** Persists Junior state only when a Junior transition actually changed it. */
function commitJunior(state: AppState, next: JuniorState): AppState {
  if (next === state.junior) return state;
  storageSet(STORAGE_KEYS.junior, next);
  return { ...state, junior: next };
}

/** Exported for reducer-level unit tests only — not part of the app's public surface. */
export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'MARK_DRILL_MASTERED': {
      if (state.masteredDrills.includes(action.drillId)) return state;
      const next = [...state.masteredDrills, action.drillId];
      storageSet(STORAGE_KEYS.masteredDrills, next);
      return { ...state, masteredDrills: next };
    }
    case 'MARK_FIRSTS_SEEN': {
      const fresh = action.ids.filter((id) => !state.firstsSeen.includes(id));
      if (fresh.length === 0) return state;
      const next = [...state.firstsSeen, ...fresh];
      storageSet(STORAGE_KEYS.firstsSeen, next);
      return { ...state, firstsSeen: next };
    }
    case 'SAVE_NOTEBOOK_ENTRY': {
      // A guest cannot save: the guest-to-account copy would otherwise leave a
      // `::guest` copy behind for the next guest on a shared device.
      if (!isAccountScope()) return state;
      const next = upsertEntry(state.notebook, action.draft, action.now);
      if (next === state.notebook) return state;
      storageSet(STORAGE_KEYS.notebook, next);
      return { ...state, notebook: next };
    }
    case 'SET_NOTEBOOK':
      return isAccountScope() ? { ...state, notebook: action.entries } : state;
    case 'SET_LEARNER_TRACK': {
      if (state.learnerTrack === action.track) return state;
      storageSet(STORAGE_KEYS.learnerTrack, action.track);
      return { ...state, learnerTrack: action.track };
    }
    case 'SET_EXAM_PROGRAMME': {
      if (state.examProgramme === action.programme) return state;
      storageSet(STORAGE_KEYS.examProgramme, action.programme);
      return { ...state, examProgramme: action.programme };
    }
    case 'SET_IBDP_PROFILE': {
      const profile = action.profile === null ? null : parseIbdpProfile(action.profile);
      if (action.profile !== null && !profile) return state; // invalid input never clears a saved profile
      if (JSON.stringify(profile) === JSON.stringify(state.ibdpProfile)) return state;
      if (profile) storageSet(STORAGE_KEYS.ibdpProfile, profile);
      else storageRemove(STORAGE_KEYS.ibdpProfile);
      return { ...state, ibdpProfile: profile };
    }
    case 'START_JUNIOR_MISSION':
      return commitJunior(state, startMission(state.junior, action.themeId, action.now));
    case 'RECORD_JUNIOR_TURN':
      return commitJunior(state, recordTurn(state.junior, action.turn, action.patternStep));
    case 'FINISH_JUNIOR_MISSION':
      return commitJunior(state, finishMission(state.junior, action));
    case 'MARK_JUNIOR_DEMO_SEEN':
      return commitJunior(state, markDemoSeen(state.junior));
    case 'SET_JUNIOR_STATE':
      return { ...state, junior: action.junior };
    case 'MIRROR_LEARNER_TRACK':
      return { ...state, learnerTrack: action.track };
    case 'MIRROR_EXAM_PROGRAMME':
      return { ...state, examProgramme: action.programme };
    case 'MIRROR_IBDP_PROFILE':
      return { ...state, ibdpProfile: action.profile };
    case 'ADD_XP': {
      const { totalXP, totalGems, gemGain, activeBoosters } = action;
      const animId = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
      const newLevel = levelFor(totalXP);
      const prevLevel = levelFor(state.profile.total_xp);
      const newLevelReached = newLevel.index > prevLevel.index ? newLevel.name : state.newLevelReached;
      const newGemAnimations = gemGain > 0
        ? [...state.gemAnimations, { id: 'g' + animId, amount: gemGain, x: (action.x ?? 50) + 5, y: action.y ?? 50 }]
        : state.gemAnimations;
      return {
        ...state,
        profile: { ...state.profile, total_xp: totalXP, gems: totalGems, activeBoosters, current_level: newLevel.name as UserProfile['current_level'] },
        xpAnimations: [...state.xpAnimations, { id: animId, amount: action.amount, x: action.x ?? 50, y: action.y ?? 50 }],
        gemAnimations: newGemAnimations,
        showXPModal: true,
        lastXPGained: action.amount,
        lastGemsGained: gemGain,
        newLevelReached,
      };
    }
    case 'DISMISS_XP_MODAL':
      return { ...state, showXPModal: false };
    case 'DISMISS_CELEBRATIONS':
      return { ...state, lastUnlockedAchievement: null, newLevelReached: null };
    case 'ADD_SESSION': {
      const { session, xpResult, newUnlockedAchievementIds, newLevelName, xpAnimX = 60, xpAnimY = 30 } = action;
      const animId = `${Date.now()}_${Math.random().toString(36).slice(2)}`;

      const newProfile = {
        ...state.profile,
        sessions_count: state.profile.sessions_count + 1,
        total_words_spoken: state.profile.total_words_spoken + session.wordCount,
        last_session_date: new Date().toISOString().split('T')[0],
        total_xp: xpResult.totalXP,
        gems: xpResult.totalGems,
        activeBoosters: xpResult.activeBoosters,
        current_level: newLevelName as UserProfile['current_level'],
      };

      const newlyUnlockedAchievements = state.achievements.filter(a => newUnlockedAchievementIds.includes(a.id) && !a.unlocked);
      const newAchievements = newUnlockedAchievementIds.length
        ? state.achievements.map(a => newUnlockedAchievementIds.includes(a.id) ? { ...a, unlocked: true, unlockedAt: new Date().toISOString() } : a)
        : state.achievements;

      const newGemAnimations = xpResult.gemsGain > 0
        ? [...state.gemAnimations, { id: 'g' + animId, amount: xpResult.gemsGain, x: 55, y: 50 }]
        : state.gemAnimations;

      // learner-model §3/§4.2: a counted Exam Sim attempt's three area marks
      // (ADR 0007 — examObservations drops Coached/typed/resumed/early-start).
      // Deduplicated by session id inside applyObservations.
      const examObs = examObservations({
        sessionId: session.id, date: session.createdAt, mode: session.mode,
        practiceOnly: session.practiceOnly, marks: session.examMarks,
      });
      const withModel = recordSkillObservations(state, examObs, Date.now());

      return {
        ...withModel,
        profile: newProfile,
        recentSessions: state.recentSessions.some(s => s.id === session.id)
          ? state.recentSessions
          : [session, ...state.recentSessions].slice(0, 20),
        achievements: newAchievements,
        xpAnimations: [...state.xpAnimations, { id: animId, amount: xpResult.gain, x: xpAnimX, y: xpAnimY }],
        gemAnimations: newGemAnimations,
        showXPModal: true,
        lastXPGained: xpResult.gain,
        lastGemsGained: xpResult.gemsGain,
        focusedSkillId: null,
        lastUnlockedAchievement: newlyUnlockedAchievements[0] || null,
        newLevelReached: (newLevelName !== state.profile.current_level) ? newLevelName : null,
      };
    }

    case 'SET_ECONOMY': {
      // Applies the server RPC's returned balance/inventory directly — never
      // computed locally (Shop plan §14.6: this is what kills the
      // purchase-refund double-write at the root, replacing PURCHASE_ITEM).
      return {
        ...state,
        profile: { ...state.profile, gems: action.balance, inventory: action.inventory },
      };
    }
    case 'UNLOCK_ACHIEVEMENT':
      return {
        ...state,
        achievements: state.achievements.map(a =>
          a.id === action.achievementId ? { ...a, unlocked: true, unlockedAt: new Date().toISOString() } : a
        ),
      };
    case 'REMOVE_XP_ANIMATION':
      return { ...state, xpAnimations: state.xpAnimations.filter(a => a.id !== action.id) };
    case 'REMOVE_GEM_ANIMATION':
      return { ...state, gemAnimations: state.gemAnimations.filter(a => a.id !== action.id) };
    case 'SET_PROFILE':
      return { ...state, profile: action.profile };
    case 'TOGGLE_SOUND': {
      const next = !state.soundEnabled;
      storageSetRaw(STORAGE_KEYS.soundEnabled, String(next));
      return { ...state, soundEnabled: next };
    }
    case 'TOGGLE_DARK_MODE': {
      const next = !state.darkMode;
      storageSetRaw(STORAGE_KEYS.darkMode, String(next));
      return { ...state, darkMode: next };
    }
    case 'UPDATE_SKILL_PROFILE':
      return { ...state, skillProfile: action.skillProfile };
    case 'SET_FOCUSED_SKILL':
      return { ...state, focusedSkillId: action.skillId };

    case 'START_SESSION':
      return { ...state, activeSession: action.session };

    case 'UPDATE_ACTIVE_SESSION':
      return { ...state, activeSession: action.session };

    case 'END_SESSION':
      return { ...state, activeSession: null };

    case 'UPDATE_TOPIC_MASTERY': {
      const updated = { ...state.topicMastery, [action.entry.topicKey]: action.entry };
      return {
        ...state,
        topicMastery: updated,
        justMasteredTopic: action.justMastered ? action.entry.topicKey : state.justMasteredTopic,
      };
    }

    case 'CLEAR_JUST_MASTERED':
      return { ...state, justMasteredTopic: null };

    case 'SET_AI_ENGINE': {
      storageSetRaw(STORAGE_KEYS.aiEngine, action.engine);
      return { ...state, preferredEngine: action.engine };
    }

    case 'SET_DIFFICULTY': {
      storageSetRaw(STORAGE_KEYS.difficulty, action.tier);
      return { ...state, selectedDifficulty: action.tier };
    }

    case 'SET_AIM': {
      storageSetRaw(STORAGE_KEYS.aim, action.aim);
      return { ...state, aim: action.aim };
    }

    case 'SET_MARKING_LEVEL': {
      storageSetRaw(STORAGE_KEYS.markingLevel, action.level);
      return { ...state, markingLevel: action.level };
    }

    case 'SET_DAILY_GOAL': {
      const goal = clampDailyGoal(action.goal);
      storageSetRaw(STORAGE_KEYS.dailyGoal, String(goal));
      return { ...state, dailyGoal: goal };
    }

    case 'RECORD_SKILL_OBSERVATIONS':
      return recordSkillObservations(state, action.observations, action.now ?? Date.now());

    case 'HYDRATE_LEARNER_MODEL': {
      if (action.persist) writeLearnerModel(action.model);
      return { ...state, learnerModel: action.model };
    }

    default:
      return state;
  }
}

const AppContext = createContext<{ state: AppState; dispatch: React.Dispatch<Action>; authUser: User | null; migrationPhase: MigrationPhase | null; dismissMigration: () => void } | null>(null);

export function AppProvider({ identity, children }: { identity: string; children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, buildInitialState);
  const { user: authUser } = useAuth();
  const [migrationPhase, setMigrationPhase] = useState<MigrationPhase | null>(null);
  const hydrationComplete = useRef(false);
  const sessionHydrationInProgress = useRef(false);
  const xpDismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissMigration = useCallback(() => setMigrationPhase(null), []);

  // Dev-time sanity check: warn if achievement definitions and rules are out of sync.
  useEffect(() => { validateAchievementRegistry(); }, []);

  // learner-model §4.2/§4.5: persist a first-run bootstrap, then feed every newly
  // appended evidence batch into the model (the reducer is the only writer).
  useEffect(() => {
    if (state.learnerModel && !parseStoredLearnerModel(storageGet<unknown>(STORAGE_KEYS.learnerModel, null), getLearnerModelDeviceId())) {
      writeLearnerModel(state.learnerModel);
    }
    return onEvidenceAppended((events) => {
      const observations = observationsFromEvents(events, reviewItemLookup());
      if (observations.length > 0) dispatch({ type: 'RECORD_SKILL_OBSERVATIONS', observations });
    });
    // Mount only: the listener dispatches, it never reads stale state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-dismiss XP modal after 3 seconds (fix for known never-dismissing bug)
  useEffect(() => {
    if (state.showXPModal) {
      if (xpDismissTimer.current) clearTimeout(xpDismissTimer.current);
      xpDismissTimer.current = setTimeout(() => {
        dispatch({ type: 'DISMISS_XP_MODAL' });
      }, 3000);
    }
    return () => {
      if (xpDismissTimer.current) clearTimeout(xpDismissTimer.current);
    };
  }, [state.showXPModal]);

  // Balance/inventory refetch — server (gem_events/user_inventory) is the sole
  // authority (Shop plan §14.1); this dispatches SET_ECONOMY with the live
  // snapshot, never a locally-computed value.
  const refetchEconomy = useCallback(async (userId: string) => {
    const snapshot = await getEconomySnapshot(userId);
    dispatch({ type: 'SET_ECONOMY', balance: snapshot.balance, inventory: snapshot.inventory });
    // Server-reconciled inventory cache, read synchronously by
    // progressionService.hasStreakFreeze/consumeStreakFreeze (Shop plan §14.4
    // A9 fix) — analyticsService.updateStreak runs synchronously and cannot
    // await a network round-trip, so it reads this cache instead.
    storageSet(STORAGE_KEYS.shopInventoryCache, snapshot.inventory);
  }, []);

  // Auth state subscription + cloud hydration
  useEffect(() => {
    // Topic progress, the spaced-review schedule and Learn settings — merged
    // from the cloud copy, then pushed back with whatever the cloud lacked.
    async function hydrateLearnState(userId: string) {
      const learn = await hydrateLearnerState(userId);
      if (!learn) return;
      for (const key of learn.changedTopics) {
        dispatch({ type: 'UPDATE_TOPIC_MASTERY', entry: learn.topicMastery[key], justMastered: false });
      }
      if (learn.settings.aim) dispatch({ type: 'SET_AIM', aim: learn.settings.aim });
      if (learn.settings.markingLevel) dispatch({ type: 'SET_MARKING_LEVEL', level: learn.settings.markingLevel });
      if (learn.settings.dailyGoal) dispatch({ type: 'SET_DAILY_GOAL', goal: learn.settings.dailyGoal });
      if (learn.learnerModel) dispatch({ type: 'HYDRATE_LEARNER_MODEL', model: learn.learnerModel });
      void pushLearnerState(userId);
    }

    async function hydrateFromCloud(userId: string) {
      // Step 0: suppress incremental session pushes during hydration
      sessionHydrationInProgress.current = true;

      // Step 0.25: guest → this account's first sign-in (plan §6 rule 3) —
      // additive-only, one-time copy, ahead of the migration check below so
      // hasMeaningfulLocalData() sees the inherited guest data.
      if (hasNoScopedDataYet(userId)) {
        copyGuestScopeToIdentity(userId);
      }

      // Step 0.5: first-login migration gate
      // pullProgressionFromCloud is called once and shared with Step 1 below.
      const cloudRow = await pullProgressionFromCloud(userId);

      if (cloudRow !== null) {
        const localRecord = storageGet<MigrationRecord | null>(STORAGE_KEYS.migrationV1, null);
        const cloudVersion = cloudRow.migration_version ?? 0;

        if (cloudVersion >= 1 && localRecord?.userId !== userId) {
          // Cloud already migrated but local flag is absent (new device) — sync flag locally
          await markMigrationComplete(userId);
        } else if (isMigrationNeeded(userId, localRecord, cloudVersion)) {
          // Sessions + evidence needed for migration phases; pull them first
          const { mergedSessions, cloudIds } = await hydrateSessionsFromCloud(userId);
          const { cloudIds: cloudEvidenceIds } = await hydrateCoachFromCloud(userId);

          await runMigration(userId, mergedSessions, cloudIds, cloudEvidenceIds, setMigrationPhase);

          // Merge progression after migration (cloudRow is non-null here)
          const localRaw = getProgressionState();
          const localData = {
            xp: localRaw.xp,
            totalXP: localRaw.totalXP,
            gems: localRaw.gems,
            achievements: localRaw.achievements,
            inventory: localRaw.inventory,
            activeBoosters: localRaw.activeBoosters,
            grammarCoachUses: 0,
            roleplayCount: 0,
          };
          const merged = mergeProgressionData(localData, cloudRow);
          setProgressionData(merged);
          const mergedLevel = levelFor(merged.totalXP);
          const progressionProfile: UserProfile = {
            id: userId,
            username: cloudRow.username,
            total_xp: merged.totalXP,
            gems: merged.gems,
            current_level: mergedLevel.name as UserProfile['current_level'],
            streak_days: 0,
            longest_streak: 0,
            last_session_date: null,
            sessions_count: 0,
            total_words_spoken: 0,
            inventory: merged.inventory,
            activeBoosters: merged.activeBoosters,
            equipped: { avatar: cloudRow.avatar_emoji, frame: cloudRow.equipped_frame, nameplate: cloudRow.equipped_nameplate },
          };
          dispatch({ type: 'SET_PROFILE', profile: progressionProfile });
          merged.achievements.forEach(id => dispatch({ type: 'UNLOCK_ACHIEVEMENT', achievementId: id }));
          if (cloudDiffersFromMerged(merged, cloudRow)) {
            pushProgressionToCloud(userId, merged);
          }

          const analytics = getStats();
          const progression = getProgressionState();
          const finalLevel = levelFor(progression.totalXP);
          const newProfile: UserProfile = {
            id: userId,
            username: cloudRow.username,
            total_xp: progression.totalXP,
            gems: progression.gems,
            current_level: finalLevel.name as UserProfile['current_level'],
            streak_days: analytics.streak,
            longest_streak: analytics.streak,
            last_session_date: analytics.recentSessions[0]?.date ?? null,
            sessions_count: analytics.totalSessions,
            total_words_spoken: analytics.totalWords,
            inventory: progression.inventory,
            activeBoosters: progression.activeBoosters,
            equipped: { avatar: cloudRow.avatar_emoji, frame: cloudRow.equipped_frame, nameplate: cloudRow.equipped_nameplate },
          };
          dispatch({ type: 'SET_PROFILE', profile: newProfile });

          sessionHydrationInProgress.current = false;
          void flushPendingQueue(userId);
          void hydratePronunciationFromCloud(userId);
          void syncSpeakingLog(userId);
          void hydrateLearnState(userId);
          void hydrateXpEventsFromCloud(userId).then(async ({ mergedEvents, cloudIds }) => {
            const ledgerTotal = await getMyAllTimeXp(userId);
            if (ledgerTotal !== null) reconcileTotalFromLedger(ledgerTotal);
            void backfillXpEventsToCloud(userId, mergedEvents, cloudIds);
          });
          void flushMintQueue().then(() => refetchEconomy(userId));
          hydrationComplete.current = true;
          return;
        }
      }

      // Normal hydration path (no migration needed)
      if (cloudRow) {
        const localRaw = getProgressionState();
        const localData = {
          xp: localRaw.xp,
          totalXP: localRaw.totalXP,
          gems: localRaw.gems,
          achievements: localRaw.achievements,
          inventory: localRaw.inventory,
          activeBoosters: localRaw.activeBoosters,
          grammarCoachUses: 0,
          roleplayCount: 0,
        };
        const merged = mergeProgressionData(localData, cloudRow);
        setProgressionData(merged);

        const mergedLevel = levelFor(merged.totalXP);
        const progressionProfile: UserProfile = {
          id: userId,
          username: cloudRow.username,
          total_xp: merged.totalXP,
          gems: merged.gems,
          current_level: mergedLevel.name as UserProfile['current_level'],
          streak_days: 0,
          longest_streak: 0,
          last_session_date: null,
          sessions_count: 0,
          total_words_spoken: 0,
          inventory: merged.inventory,
          activeBoosters: merged.activeBoosters,
          equipped: { avatar: cloudRow.avatar_emoji, frame: cloudRow.equipped_frame, nameplate: cloudRow.equipped_nameplate },
        };
        dispatch({ type: 'SET_PROFILE', profile: progressionProfile });
        merged.achievements.forEach(id => dispatch({ type: 'UNLOCK_ACHIEVEMENT', achievementId: id }));

        if (cloudDiffersFromMerged(merged, cloudRow)) {
          pushProgressionToCloud(userId, merged);
        }
      }

      // Step 2: sessions — pull, merge, write localStorage
      const { mergedSessions, cloudIds } = await hydrateSessionsFromCloud(userId);

      // Step 2.5: coach evidence — pull, merge, rebuild beliefs + problems
      // Runs after sessions so sourceSessionId references are already present
      const { cloudIds: cloudEvidenceIds } = await hydrateCoachFromCloud(userId);

      // Step 2.6: pronunciation history — pull, merge, write localStorage
      const { mergedAttempts, cloudIds: cloudPronunciationIds } = await hydratePronunciationFromCloud(userId);

      // Step 2.65: Learn speaking log — pull, merge, push what the cloud lacks (no reader depends on it, so not awaited)
      void syncSpeakingLog(userId);

      // Step 2.66: topic progress, review schedule, Learn settings (learnerStateSync.ts)
      void hydrateLearnState(userId);

      // Step 2.7: XP ledger — pull, merge, write localStorage
      const { mergedEvents, cloudIds: cloudXpEventIds } = await hydrateXpEventsFromCloud(userId);

      // Step 2.8: reconcile the user's own Total XP display against the cloud
      // ledger basis (xp_baseline + SUM(xp_events)). Phase 1.3 removed
      // profiles.total_xp from the sync path, so this is what restores the
      // real number for a returning user on a fresh device (was
      // mergeProgressionData's Math.max(local, cloud.total_xp)). Monotonic;
      // emits no ledger event.
      const ledgerTotal = await getMyAllTimeXp(userId);
      if (ledgerTotal !== null) reconcileTotalFromLedger(ledgerTotal);

      // Step 3: re-read analytics (now includes merged sessions) and emit final profile
      const analytics = getStats();
      const progression = getProgressionState();
      const mergedLevel = levelFor(progression.totalXP);
      const newProfile: UserProfile = {
        id: userId,
        username: cloudRow?.username ?? null,
        total_xp: progression.totalXP,
        gems: progression.gems,
        current_level: mergedLevel.name as UserProfile['current_level'],
        streak_days: analytics.streak,
        longest_streak: analytics.streak,
        last_session_date: analytics.recentSessions[0]?.date ?? null,
        sessions_count: analytics.totalSessions,
        total_words_spoken: analytics.totalWords,
        inventory: progression.inventory,
        activeBoosters: progression.activeBoosters,
        equipped: { avatar: cloudRow?.avatar_emoji ?? null, frame: cloudRow?.equipped_frame ?? null, nameplate: cloudRow?.equipped_nameplate ?? null },
      };
      dispatch({ type: 'SET_PROFILE', profile: newProfile });

      // Step 4: backfill + flush (fire-and-forget, run concurrently)
      sessionHydrationInProgress.current = false;
      void backfillSessionsToCloud(userId, mergedSessions, cloudIds);
      void backfillEvidenceToCloud(userId, getEvidenceEvents(), cloudEvidenceIds);
      void backfillPronunciationToCloud(userId, mergedAttempts, cloudPronunciationIds);
      void backfillXpEventsToCloud(userId, mergedEvents, cloudXpEventIds);
      void flushPendingQueue(userId);
      void flushPendingPronunciationQueue(userId);
      void flushPendingXpEventQueue();
      void flushMintQueue().then(() => refetchEconomy(userId));

      // Step 5: open the gate for incremental pushes
      hydrationComplete.current = true;
      // Retention loop: the streak was just recomputed from merged sessions.
      void import('../services/notifications/learnerSnapshot')
        .then(m => m.pushLearnerSnapshot(userId))
        .catch(() => {});
    }

    if (identity !== 'guest') {
      Sentry.setUser({ id: identity, email: authUser?.email ?? undefined });
      hydrationComplete.current = false;
      void hydrateFromCloud(identity);
    } else {
      Sentry.setUser(null);
      hydrationComplete.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identity]);

  // Debounced cloud save — fires 2s after XP/gems/achievements change, gated on hydration
  useEffect(() => {
    if (!authUser || !hydrationComplete.current) return;
    markNeedsSync();
    const timer = setTimeout(() => {
      pushProgressionToCloud(authUser.id);
      // Push any XP ledger events appended locally since the last push (each
      // earning call appends synchronously — see progressionService.ts).
      // backfillXpEventsToCloud filters to already-unsynced rows internally,
      // so passing the full local log here is a cheap no-op for old events.
      void backfillXpEventsToCloud(authUser.id, getXpEventLog(), new Set());
    }, 2000);
    return () => clearTimeout(timer);
  }, [state.profile.total_xp, state.profile.gems, state.achievements, authUser?.id]);

  // Phase 4.3: debounced push-only mirror of daily_goal/notify_* to profiles,
  // for the notification cron's benefit — never read back (see
  // profileSettingsSync.ts header). Notify preferences live outside the
  // reducer (Profile.tsx's toggles write them directly to localStorage), so
  // this effect re-reads them fresh each time it fires rather than tracking
  // them as dependencies.
  useEffect(() => {
    if (!authUser || !hydrationComplete.current) return;
    const timer = setTimeout(() => {
      const { notifyStreak, notifyDailyGoal } = getNotificationPreferences();
      void pushProfileSettingsToCloud(authUser.id, { dailyGoal: state.dailyGoal, notifyStreak, notifyDailyGoal });
    }, 2000);
    return () => clearTimeout(timer);
  }, [state.dailyGoal, authUser?.id]);

  // Debounced push of topic progress, the review schedule and Learn settings —
  // pushLearnerState itself waits until this account's cloud copy was merged.
  useEffect(() => {
    if (!authUser || !hydrationComplete.current) return;
    const userId = authUser.id;
    const timer = setTimeout(() => { void pushLearnerState(userId); }, 3000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.topicMastery, state.recentSessions[0]?.id, state.aim, state.markingLevel, state.dailyGoal, state.learnerModel, authUser?.id]);

  // Incremental session push — fires after each new session, gated on auth + hydration
  const newestSessionId = state.recentSessions[0]?.id;
  useEffect(() => {
    const newest = state.recentSessions[0];
    if (!newest || !authUser || !hydrationComplete.current || sessionHydrationInProgress.current) return;
    void pushSessionToCloud(authUser.id, newest);
    void pushPendingEvidence(authUser.id);
    // Retention loop: after the orchestrator's problem detection has settled.
    const userId = authUser.id;
    const timer = setTimeout(() => {
      void import('../services/notifications/learnerSnapshot')
        .then(m => m.pushLearnerSnapshot(userId))
        .catch(() => {});
    }, 3000);
    return () => clearTimeout(timer);
  }, [newestSessionId, authUser?.id]);

  // Flush pending session queue when network comes back online
  useEffect(() => {
    if (!authUser) return;
    const userId = authUser.id;
    const handler = () => {
      void flushPendingQueue(userId);
      void pushPendingEvidence(userId);
      void flushPendingPronunciationQueue(userId);
      void flushPendingXpEventQueue();
    };
    window.addEventListener('online', handler);
    return () => window.removeEventListener('online', handler);
  }, [authUser?.id]);

  // Refetch balance/inventory when the tab regains focus (Shop plan §14.7,
  // "two tabs" concurrency case) — a purchase in another tab must reconcile
  // here without waiting for a full re-hydration.
  useEffect(() => {
    if (!authUser) return;
    const userId = authUser.id;
    const handler = () => {
      if (document.visibilityState === 'visible' && hydrationComplete.current) {
        void refetchEconomy(userId);
        // Keeps the timezone and focus fresh; a no-op when nothing changed.
        void import('../services/notifications/learnerSnapshot')
          .then(m => m.pushLearnerSnapshot(userId))
          .catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, [authUser?.id, refetchEconomy]);

  // Sync state when localStorage changes in other tabs or through direct service calls
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      // Writes go through the scoped API, so a cross-tab StorageEvent's `e.key`
      // is the real key: bare for device-scoped (aiEngine), `base::identity`
      // for the rest. Compare against the resolved key, not the bare constant.
      if (matchesScopedKey(e.key, STORAGE_KEYS.aiEngine) && e.newValue) {
        dispatch({ type: 'SET_AI_ENGINE', engine: e.newValue as AIEngine });
        return;
      }
      if (matchesScopedKey(e.key, STORAGE_KEYS.difficulty) && e.newValue) {
        dispatch({ type: 'SET_DIFFICULTY', tier: e.newValue as DifficultyTier });
        return;
      }
      if (matchesScopedKey(e.key, STORAGE_KEYS.aim) && e.newValue) {
        dispatch({ type: 'SET_AIM', aim: e.newValue as Aim });
        return;
      }
      if (matchesScopedKey(e.key, STORAGE_KEYS.markingLevel) && isMarkingLevel(e.newValue)) {
        dispatch({ type: 'SET_MARKING_LEVEL', level: e.newValue });
        return;
      }
      if (matchesScopedKey(e.key, STORAGE_KEYS.notebook)) {
        // Another tab saved (or the account's notes were removed): mirror it, parsed defensively.
        let entries: NotebookEntry[] = [];
        try {
          entries = e.newValue ? parseNotebook(JSON.parse(e.newValue)) : [];
        } catch {
          entries = [];
        }
        dispatch({ type: 'SET_NOTEBOOK', entries });
        return;
      }
      if (matchesScopedKey(e.key, STORAGE_KEYS.learnerModel)) {
        // Another tab recorded an answer: mirror its model (already written there).
        let raw: unknown = null;
        try { raw = e.newValue ? JSON.parse(e.newValue) : null; } catch { raw = null; }
        const model = parseStoredLearnerModel(raw, getLearnerModelDeviceId());
        if (model) dispatch({ type: 'HYDRATE_LEARNER_MODEL', model });
        return;
      }
      if (matchesScopedKey(e.key, STORAGE_KEYS.learnerTrack)) {
        let raw: unknown = null;
        try { raw = e.newValue ? JSON.parse(e.newValue) : null; } catch { raw = null; }
        dispatch({ type: 'MIRROR_LEARNER_TRACK', track: parseLearnerTrack(raw) });
        return;
      }
      if (matchesScopedKey(e.key, STORAGE_KEYS.examProgramme)) {
        let raw: unknown = null;
        try { raw = e.newValue ? JSON.parse(e.newValue) : null; } catch { raw = null; }
        dispatch({ type: 'MIRROR_EXAM_PROGRAMME', programme: parseExamProgramme(raw) });
        return;
      }
      if (matchesScopedKey(e.key, STORAGE_KEYS.ibdpProfile)) {
        let raw: unknown = null;
        try { raw = e.newValue ? JSON.parse(e.newValue) : null; } catch { raw = null; }
        dispatch({ type: 'MIRROR_IBDP_PROFILE', profile: parseIbdpProfile(raw) });
        return;
      }
      if (matchesScopedKey(e.key, STORAGE_KEYS.junior)) {
        let raw: unknown = null;
        try { raw = e.newValue ? JSON.parse(e.newValue) : null; } catch { raw = null; }
        dispatch({ type: 'SET_JUNIOR_STATE', junior: parseJuniorState(raw, Date.now()) });
        return;
      }
      if (matchesScopedKey(e.key, STORAGE_KEYS.progression) || matchesScopedKey(e.key, STORAGE_KEYS.analytics)) {
        const progression = getProgressionState();
        const analytics = getStats();
        const updatedProfile = {
          ...state.profile,
          total_xp: progression.xp,
          gems: progression.gems,
          current_level: progression.level.name as UserProfile['current_level'],
          streak_days: analytics.streak,
          inventory: progression.inventory || {},
          activeBoosters: progression.activeBoosters || [],
        };
        dispatch({ type: 'SET_PROFILE', profile: updatedProfile });
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [state.profile]);

  // Sync streak_days from analytics on mount (analytics has the authoritative date math)
  useEffect(() => {
    const stats = getStats();
    if (stats.streak !== state.profile.streak_days) {
      dispatch({ type: 'SET_PROFILE', profile: { ...state.profile, streak_days: stats.streak } });
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.darkMode);
  }, [state.darkMode]);

  return <AppContext.Provider value={{ state, dispatch, authUser, migrationPhase, dismissMigration }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function dispatchAddXP(
  dispatch: Dispatch<Action>,
  amount: number,
  source: XpSource,
  coords?: { x: number; y: number }
) {
  const prev = getProgressionState();
  const { totalXP, totalGems, activeBoosters } = awardGemsForXP(amount, source);
  const gemGain = totalGems - prev.gems;
  dispatch({ type: 'ADD_XP', amount, totalXP, totalGems, gemGain, activeBoosters, ...coords });
}
