import { STORAGE_KEYS, storageGet, storageSet } from '../../services/persistence/storage';
import { LEVELS, type SlotKind } from '../../data/answerBuilder';
import { BUILD_ORDER, PRACTICES, practiceForSlot, type Practice, type Setup } from './engine';

/**
 * Answer Builder's only persistence: the setup used last, how many answers
 * have been built, the prompts seen lately (so a round is not the last one
 * again) and which parts tripped the learner lately. Local to the device and
 * account, never synced, never an XP or Session write — a game for its own
 * sake. Ids, flags and counts only: never what was said or heard.
 */

interface Stored {
  version: 1;
  last: Setup | null;
  built: number;
  recent: string[];
  /** Per part, the last tries as 1 (a wrong card came first) or 0 (right first time). */
  tries: Partial<Record<SlotKind, number[]>>;
}

const EMPTY: Stored = { version: 1, last: null, built: 0, recent: [], tries: {} };

export const MAX_RECENT = 30;
export const MAX_TRIES = 20;
/** A part needs this many tries before it is called out. */
export const MIN_TRIES = 6;
/** ...and this share of them went wrong first. */
export const SLIP_SHARE = 0.4;

const isSetup = (v: unknown): v is Setup => {
  if (!v || typeof v !== 'object') return false;
  const s = v as Record<string, unknown>;
  return LEVELS.includes(s.level as never) && PRACTICES.some(p => p.id === s.practice) && typeof s.english === 'boolean';
};

function read(): Stored {
  const raw = storageGet<unknown>(STORAGE_KEYS.answerBuilder, EMPTY);
  if (!raw || typeof raw !== 'object' || (raw as Stored).version !== 1) return EMPTY;
  const r = raw as Partial<Stored>;
  const tries: Stored['tries'] = {};
  for (const slot of BUILD_ORDER) {
    const list = r.tries?.[slot];
    if (Array.isArray(list)) tries[slot] = list.filter(n => n === 0 || n === 1).slice(-MAX_TRIES);
  }
  return {
    version: 1,
    last: isSetup(r.last) ? r.last : null,
    built: typeof r.built === 'number' && Number.isFinite(r.built) && r.built >= 0 ? Math.floor(r.built) : 0,
    recent: (Array.isArray(r.recent) ? r.recent : []).filter((id): id is string => typeof id === 'string').slice(-MAX_RECENT),
    tries,
  };
}

const write = (next: Stored) => storageSet(STORAGE_KEYS.answerBuilder, next);

export const getLastSetup = (): Setup | null => read().last;
export const saveLastSetup = (setup: Setup): void => write({ ...read(), last: setup });
export const getBuilt = (): number => read().built;
export const getRecent = (): string[] => read().recent;

export function noteRecent(ids: readonly string[]): void {
  const stored = read();
  write({ ...stored, recent: [...stored.recent.filter(id => !ids.includes(id)), ...ids].slice(-MAX_RECENT) });
}

/**
 * One finished answer: the parts the learner chose, and which of them had a
 * wrong card picked before the right one. Parts that were given are not tries.
 */
export function recordAnswer(played: readonly SlotKind[], missed: readonly SlotKind[]): void {
  const stored = read();
  const tries = { ...stored.tries };
  for (const slot of played) tries[slot] = [...(tries[slot] ?? []), missed.includes(slot) ? 1 : 0].slice(-MAX_TRIES);
  write({ ...stored, built: stored.built + 1, tries });
}

/** The part that has tripped the learner most lately, as the practice that drills it. Null when nothing stands out. */
export function suggestedPractice(): { slot: SlotKind; practice: Practice } | null {
  const { tries } = read();
  let best: { slot: SlotKind; rate: number } | null = null;
  for (const slot of BUILD_ORDER) {
    const list = tries[slot] ?? [];
    if (list.length < MIN_TRIES) continue;
    const rate = list.reduce((n, x) => n + x, 0) / list.length;
    if (rate >= SLIP_SHARE && (!best || rate > best.rate)) best = { slot, rate };
  }
  return best ? { slot: best.slot, practice: practiceForSlot[best.slot] } : null;
}
