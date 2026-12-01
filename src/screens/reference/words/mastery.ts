export interface LocalMasterySummary {
  isTracked: boolean;
  label: string;
  sessionsCompleted: number;
  averageScore: number | null;
  xp: number;
  streak: number;
}

export const GUEST_MASTERY_SUMMARY: LocalMasterySummary = {
  isTracked: false,
  label: 'Guest / Not tracked yet',
  sessionsCompleted: 0,
  averageScore: null,
  xp: 0,
  streak: 0,
};

const KNOWN_WORDS_STORAGE_KEY = 'frenchCoach_vocabAtlasKnown';

interface StoredTopicMastery {
  topicKey?: string;
  sessionsCompleted?: number;
  averageScore?: number | null;
  mastered?: boolean;
}

interface StoredProgression {
  xp?: number;
  streak?: number;
}

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function findScopedKeys(prefix: string): string[] {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return [];
  const keys: string[] = [];
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && (k === prefix || k.startsWith(`${prefix}::`))) {
        keys.push(k);
      }
    }
  } catch {
    return [];
  }
  return keys;
}

/**
 * Safely reads optional local mastery & XP state from localStorage.
 * Must be called inside useEffect (never during SSR/initial render).
 */
export function readLocalMasterySummary(learnKey?: string): LocalMasterySummary {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return GUEST_MASTERY_SUMMARY;
  }

  let bestSessions = 0;
  let bestAverage: number | null = null;
  let hasMasteredTopic = false;
  let hasAnyTopicRecord = false;

  for (const key of findScopedKeys('frenchCoach_topicMastery')) {
    const map = safeParseJson<Record<string, StoredTopicMastery>>(window.localStorage.getItem(key));
    if (!map || typeof map !== 'object') continue;
    const entries = learnKey
      ? (map[learnKey] ? [map[learnKey]] : [])
      : Object.values(map);

    for (const entry of entries) {
      if (!entry || typeof entry !== 'object') continue;
      const sessions = typeof entry.sessionsCompleted === 'number' ? entry.sessionsCompleted : 0;
      if (sessions > 0) hasAnyTopicRecord = true;
      if (entry.mastered) hasMasteredTopic = true;
      if (sessions >= bestSessions) {
        bestSessions = sessions;
        bestAverage = typeof entry.averageScore === 'number' ? Math.round(entry.averageScore) : bestAverage;
      }
    }
  }

  let bestXp = 0;
  let bestStreak = 0;
  for (const key of findScopedKeys('frenchCoach_progression')) {
    const prog = safeParseJson<StoredProgression>(window.localStorage.getItem(key));
    if (!prog || typeof prog !== 'object') continue;
    if (typeof prog.xp === 'number' && prog.xp > bestXp) bestXp = prog.xp;
    if (typeof prog.streak === 'number' && prog.streak > bestStreak) bestStreak = prog.streak;
  }

  if (!hasAnyTopicRecord && bestXp === 0) {
    return GUEST_MASTERY_SUMMARY;
  }

  if (learnKey && hasAnyTopicRecord) {
    const scorePart = bestAverage !== null ? ` · ${bestAverage}% avg` : '';
    const masteredPart = hasMasteredTopic ? ' · Mastered' : '';
    return {
      isTracked: true,
      label: `${bestSessions} session${bestSessions === 1 ? '' : 's'}${scorePart}${masteredPart}`,
      sessionsCompleted: bestSessions,
      averageScore: bestAverage,
      xp: bestXp,
      streak: bestStreak,
    };
  }

  return {
    isTracked: true,
    label: bestXp > 0
      ? `Tracked locally · ${bestXp} XP${bestStreak > 0 ? ` · ${bestStreak}-day streak` : ''}`
      : `Tracked locally · ${bestSessions} session${bestSessions === 1 ? '' : 's'}`,
    sessionsCompleted: bestSessions,
    averageScore: bestAverage,
    xp: bestXp,
    streak: bestStreak,
  };
}

export function readKnownWordIds(): Set<string> {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return new Set();
  }
  try {
    const parsed = safeParseJson<unknown>(window.localStorage.getItem(KNOWN_WORDS_STORAGE_KEY));
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((item): item is string => typeof item === 'string'));
  } catch {
    return new Set();
  }
}

export function toggleKnownWordId(wordId: string): Set<string> {
  const next = readKnownWordIds();
  if (next.has(wordId)) {
    next.delete(wordId);
  } else {
    next.add(wordId);
  }
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    try {
      window.localStorage.setItem(KNOWN_WORDS_STORAGE_KEY, JSON.stringify([...next]));
    } catch {
      // Ignore storage quota errors gracefully.
    }
  }
  return next;
}
