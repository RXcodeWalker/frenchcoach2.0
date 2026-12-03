// @vitest-environment jsdom
// ── AppContext reducer — pure unit tests ────────────────────────────────────
// reducer is a pure function of (state, action); no storage/React needed.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { reducer } from '../AppContext';
import { setStorageScope, getStorageScope } from '../../services/persistence/storage';
import { emptyJuniorState } from '../../domain/junior/state';
import type { NotebookEntry } from '../../domain/learn/notebook/notebook';
import type { UserProfile } from '../../types/index';
import { emptyModel } from '../../domain/learnerModel/update';

function baseProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 'u1',
    username: 'test',
    total_xp: 0,
    gems: 0,
    current_level: 'Beginner',
    streak_days: 0,
    longest_streak: 0,
    last_session_date: null,
    sessions_count: 0,
    total_words_spoken: 0,
    inventory: {},
    activeBoosters: [],
    equipped: { avatar: null, frame: null, nameplate: null },
    ...overrides,
  };
}

// Minimal state fixture — only the fields ADD_XP's reducer branch reads/writes matter here.
function baseState(overrides: { profile?: Partial<UserProfile> } = {}) {
  return {
    profile: baseProfile(overrides.profile),
    achievements: [],
    recentSessions: [],
    xpAnimations: [],
    gemAnimations: [],
    showXPModal: false,
    lastXPGained: 0,
    lastGemsGained: 0,
    soundEnabled: true,
    darkMode: false,
    skillProfile: {} as never,
    focusedSkillId: null,
    masteredDrills: [],
    firstsSeen: [],
    notebook: [] as NotebookEntry[],
    learnerTrack: 'exam' as const,
    examProgramme: 'igcse0520' as const,
    ibdpProfile: null,
    junior: emptyJuniorState(),
    lastUnlockedAchievement: null,
    newLevelReached: null,
    activeSession: null,
    topicMastery: {},
    justMasteredTopic: null,
    preferredEngine: 'groq' as never,
    selectedDifficulty: 'A2' as never,
    aim: 'balanced' as never,
    markingLevel: 'exam' as const,
    dailyGoal: 3,
    learnerModel: emptyModel('test-device'),
  };
}

describe('ADD_XP reducer — level-down does not trigger a celebration (reliability plan §2.6)', () => {
  it('sets newLevelReached when XP crosses a level boundary upward', () => {
    const state = baseState({ profile: { total_xp: 400, current_level: 'Beginner' } });
    const next = reducer(state, {
      type: 'ADD_XP',
      amount: 200,
      totalXP: 600, // crosses the 500 Intermediate threshold
      totalGems: 0,
      gemGain: 0,
      activeBoosters: [],
    });
    expect(next.newLevelReached).toBe('Intermediate');
  });

  it('does NOT set newLevelReached when a negative XP delta drops the level name (DailyNewsFlash reveal-penalty case)', () => {
    const state = baseState({ profile: { total_xp: 600, current_level: 'Intermediate' } });
    const next = reducer(state, {
      type: 'ADD_XP',
      amount: -200,
      totalXP: 400, // drops back below the 500 Intermediate threshold
      totalGems: 0,
      gemGain: 0,
      activeBoosters: [],
    });
    expect(next.newLevelReached).toBeNull();
    expect(next.profile.current_level).toBe('Beginner');
  });

  it('leaves an existing pending newLevelReached untouched when this XP change causes no further level change', () => {
    const state = { ...baseState({ profile: { total_xp: 500, current_level: 'Intermediate' } }), newLevelReached: 'Intermediate' };
    const next = reducer(state, {
      type: 'ADD_XP',
      amount: 10,
      totalXP: 510,
      totalGems: 0,
      gemGain: 0,
      activeBoosters: [],
    });
    expect(next.newLevelReached).toBe('Intermediate');
  });
});

describe('MARK_FIRSTS_SEEN reducer (Learn feedback Batch 6c)', () => {
  it('adds only the ids not already seen, and persists them', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const next = reducer({ ...baseState(), firstsSeen: ['past'] }, { type: 'MARK_FIRSTS_SEEN', ids: ['past', 'future'] });
    expect(next.firstsSeen).toEqual(['past', 'future']);
    expect(setItem.mock.calls.some(([key]) => String(key).includes('frenchCoach_firstsSeen'))).toBe(true);
    setItem.mockRestore();
  });

  it('is a no-op (same state, no write) when everything was already said', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const state = { ...baseState(), firstsSeen: ['past'] };
    expect(reducer(state, { type: 'MARK_FIRSTS_SEEN', ids: ['past'] })).toBe(state);
    expect(setItem).not.toHaveBeenCalled();
    setItem.mockRestore();
  });
});

describe('SAVE_NOTEBOOK_ENTRY reducer (Learn feedback Batch 6d)', () => {
  const draft = {
    questionId: 'q1',
    question: 'Que fais-tu le week-end ?',
    topicKey: 'hobbies',
    subTopic: 'weekends',
    answer: 'Je suis allé au cinéma.',
    phrases: ['je suis allé'],
  };
  let priorScope: string | null;

  beforeEach(() => {
    priorScope = getStorageScope();
    localStorage.clear();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    if (priorScope) setStorageScope(priorScope);
  });

  it('saves for a signed-in account and persists under the account-scoped key', () => {
    setStorageScope('user-1');
    const next = reducer(baseState(), { type: 'SAVE_NOTEBOOK_ENTRY', draft, now: '2026-10-09T10:00:00Z' });
    expect(next.notebook).toHaveLength(1);
    expect(next.notebook[0]).toMatchObject({ questionId: 'q1', answer: 'Je suis allé au cinéma.', savedAt: '2026-10-09T10:00:00Z', history: [] });
    expect(JSON.parse(localStorage.getItem('frenchCoach_notebook::user-1') ?? 'null')).toHaveLength(1);
    expect(localStorage.getItem('frenchCoach_notebook')).toBeNull();
  });

  it('replaces the same question and keeps the old answer as history', () => {
    setStorageScope('user-1');
    const a = reducer(baseState(), { type: 'SAVE_NOTEBOOK_ENTRY', draft, now: '1' });
    const b = reducer(a, { type: 'SAVE_NOTEBOOK_ENTRY', draft: { ...draft, answer: 'Le samedi, je vais au cinéma.', phrases: [] }, now: '2' });
    expect(b.notebook).toHaveLength(1);
    expect(b.notebook[0].answer).toBe('Le samedi, je vais au cinéma.');
    expect(b.notebook[0].history.map((h) => h.answer)).toEqual(['Je suis allé au cinéma.']);
  });

  it('saving the same answer again is a no-op (same state, no write)', () => {
    setStorageScope('user-1');
    const a = reducer(baseState(), { type: 'SAVE_NOTEBOOK_ENTRY', draft, now: '1' });
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    expect(reducer(a, { type: 'SAVE_NOTEBOOK_ENTRY', draft, now: '2' })).toBe(a);
    expect(setItem).not.toHaveBeenCalled();
  });

  it('a guest cannot save: no state change and nothing written under any key', () => {
    setStorageScope('guest');
    const state = baseState();
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    expect(reducer(state, { type: 'SAVE_NOTEBOOK_ENTRY', draft, now: '1' })).toBe(state);
    expect(setItem).not.toHaveBeenCalled();
    expect(Object.keys(localStorage).filter((k) => k.includes('notebook'))).toEqual([]);
  });

  it('SET_NOTEBOOK mirrors another tab without writing, and is ignored for a guest', () => {
    setStorageScope('user-1');
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const entries = reducer(baseState(), { type: 'SAVE_NOTEBOOK_ENTRY', draft, now: '1' }).notebook;
    setItem.mockClear();
    expect(reducer(baseState(), { type: 'SET_NOTEBOOK', entries }).notebook).toBe(entries);
    expect(setItem).not.toHaveBeenCalled();
    setStorageScope('guest');
    const state = baseState();
    expect(reducer(state, { type: 'SET_NOTEBOOK', entries })).toBe(state);
  });
});

describe('Junior track reducer actions (Batch 3A)', () => {
  const prevScope = getStorageScope();
  beforeEach(() => { localStorage.clear(); setStorageScope('user-1'); });
  afterEach(() => { if (prevScope) setStorageScope(prevScope); });

  it('SET_LEARNER_TRACK persists under the account-scoped key', () => {
    const next = reducer(baseState(), { type: 'SET_LEARNER_TRACK', track: 'junior' });
    expect(next.learnerTrack).toBe('junior');
    expect(JSON.parse(localStorage.getItem('frenchCoach_learnerTrack::user-1') ?? 'null')).toBe('junior');
    expect(localStorage.getItem('frenchCoach_learnerTrack')).toBeNull();
  });

  it('plays a mission through: start, record turns, finish', () => {
    let s = reducer(baseState(), { type: 'START_JUNIOR_MISSION', themeId: 'colors', now: 1000 });
    s = reducer(s, { type: 'RECORD_JUNIOR_TURN', turn: { turnId: 't1', outcome: 'none' }, patternStep: { patternId: 'j-aime-le-X', step: 'echo' } });
    s = reducer(s, { type: 'RECORD_JUNIOR_TURN', turn: { turnId: 't2', outcome: 'got' } });
    expect(s.junior.activeMission?.results).toHaveLength(2);
    expect(s.junior.outcomeTally).toEqual({ got: 1, almost: 0, none: 1 });
    s = reducer(s, { type: 'FINISH_JUNIOR_MISSION', themeId: 'colors', stickerId: 'colors-1', unlockId: 'outfit-1' });
    expect(s.junior.activeMission).toBeNull();
    expect(s.junior.stickers).toEqual({ colors: ['colors-1'] });
    expect(s.junior.unlocks).toEqual(['outfit-1']);
    expect(s.junior.missionsDone).toEqual({ colors: 1 });
    const stored = JSON.parse(localStorage.getItem('frenchCoach_junior::user-1') ?? 'null');
    expect(stored.stickers).toEqual({ colors: ['colors-1'] });
  });

  it('a double FINISH does not award twice', () => {
    let s = reducer(baseState(), { type: 'START_JUNIOR_MISSION', themeId: 'colors', now: 1 });
    s = reducer(s, { type: 'FINISH_JUNIOR_MISSION', themeId: 'colors', stickerId: 'colors-1' });
    const again = reducer(s, { type: 'FINISH_JUNIOR_MISSION', themeId: 'colors', stickerId: 'colors-2' });
    expect(again).toBe(s);
  });

  it('never touches sessions, XP, mastery or any non-Junior storage key', () => {
    const base = baseState();
    let s = reducer(base, { type: 'SET_LEARNER_TRACK', track: 'junior' });
    s = reducer(s, { type: 'MARK_JUNIOR_DEMO_SEEN' });
    s = reducer(s, { type: 'START_JUNIOR_MISSION', themeId: 'colors', now: 1 });
    s = reducer(s, { type: 'RECORD_JUNIOR_TURN', turn: { turnId: 't1', outcome: 'got' } });
    s = reducer(s, { type: 'FINISH_JUNIOR_MISSION', themeId: 'colors', stickerId: 'colors-1' });
    expect(s.profile).toBe(base.profile);
    expect(s.recentSessions).toBe(base.recentSessions);
    expect(s.topicMastery).toBe(base.topicMastery);
    expect(s.activeSession).toBeNull();
    expect(Object.keys(localStorage).sort()).toEqual(['frenchCoach_junior::user-1', 'frenchCoach_learnerTrack::user-1']);
  });
});

describe('IB programme reducer actions', () => {
  const prevScope = getStorageScope();
  const profile = { level: 'HL' as const, session: { series: 'may' as const, year: 2028 } };
  beforeEach(() => { localStorage.clear(); setStorageScope('user-1'); });
  afterEach(() => { if (prevScope) setStorageScope(prevScope); });

  it('SET_EXAM_PROGRAMME persists under the account-scoped key', () => {
    const next = reducer(baseState(), { type: 'SET_EXAM_PROGRAMME', programme: 'ibdp' });
    expect(next.examProgramme).toBe('ibdp');
    expect(JSON.parse(localStorage.getItem('frenchCoach_examProgramme::user-1') ?? 'null')).toBe('ibdp');
    expect(localStorage.getItem('frenchCoach_examProgramme')).toBeNull();
  });

  it('setting the programme already chosen is a no-op', () => {
    const s = baseState();
    expect(reducer(s, { type: 'SET_EXAM_PROGRAMME', programme: 'igcse0520' })).toBe(s);
  });

  it('SET_IBDP_PROFILE persists a valid profile and clears with null', () => {
    const next = reducer(baseState(), { type: 'SET_IBDP_PROFILE', profile });
    expect(next.ibdpProfile).toEqual(profile);
    expect(JSON.parse(localStorage.getItem('frenchCoach_ibdpProfile::user-1') ?? 'null')).toEqual(profile);
    const cleared = reducer(next, { type: 'SET_IBDP_PROFILE', profile: null });
    expect(cleared.ibdpProfile).toBeNull();
    expect(localStorage.getItem('frenchCoach_ibdpProfile::user-1')).toBeNull();
  });

  it('SET_IBDP_PROFILE refuses an invalid profile instead of storing it', () => {
    const bad = { level: 'XL', session: { series: 'may', year: 2028 } } as never;
    const next = reducer(baseState(), { type: 'SET_IBDP_PROFILE', profile: bad });
    expect(next.ibdpProfile).toBeNull();
    expect(localStorage.getItem('frenchCoach_ibdpProfile::user-1')).toBeNull();
  });

  it('an invalid non-null profile leaves a saved profile untouched; only an explicit null removes it', () => {
    const saved = reducer(baseState(), { type: 'SET_IBDP_PROFILE', profile });
    const bad = { level: 'XL', session: { series: 'may', year: 2028 } } as never;
    expect(reducer(saved, { type: 'SET_IBDP_PROFILE', profile: bad })).toBe(saved);
    expect(JSON.parse(localStorage.getItem('frenchCoach_ibdpProfile::user-1') ?? 'null')).toEqual(profile);
    expect(reducer(saved, { type: 'SET_IBDP_PROFILE', profile: null }).ibdpProfile).toBeNull();
  });

  it('the mirror actions change state without writing', () => {
    let s = reducer(baseState(), { type: 'MIRROR_EXAM_PROGRAMME', programme: 'ibdp' });
    s = reducer(s, { type: 'MIRROR_IBDP_PROFILE', profile });
    expect(s.examProgramme).toBe('ibdp');
    expect(s.ibdpProfile).toEqual(profile);
    expect(Object.keys(localStorage)).toEqual([]);
  });

  it('touches nothing but its own two keys', () => {
    const base = baseState();
    let s = reducer(base, { type: 'SET_EXAM_PROGRAMME', programme: 'ibdp' });
    s = reducer(s, { type: 'SET_IBDP_PROFILE', profile });
    expect(s.profile).toBe(base.profile);
    expect(s.recentSessions).toBe(base.recentSessions);
    expect(s.learnerTrack).toBe('exam');
    expect(Object.keys(localStorage).sort()).toEqual(['frenchCoach_examProgramme::user-1', 'frenchCoach_ibdpProfile::user-1']);
  });
});

describe('TOGGLE_SOUND reducer — the Sound effects setting persists', () => {
  beforeEach(() => localStorage.clear());

  it('writes the choice to the device-scoped key, so a reload keeps it', () => {
    setStorageScope('user-1');
    const off = reducer(baseState(), { type: 'TOGGLE_SOUND' });
    expect(off.soundEnabled).toBe(false);
    // Device-scoped like the theme: the bare key, never `::user-1`.
    expect(localStorage.getItem('frenchCoach_soundEnabled')).toBe('false');
    const on = reducer(off, { type: 'TOGGLE_SOUND' });
    expect(on.soundEnabled).toBe(true);
    expect(localStorage.getItem('frenchCoach_soundEnabled')).toBe('true');
    expect(localStorage.getItem('frenchCoach_soundEnabled::user-1')).toBeNull();
  });
});
