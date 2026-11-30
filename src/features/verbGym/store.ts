import { STORAGE_KEYS, storageGet, storageSet } from '../../services/persistence/storage';
import { FORMS, LEVELS, type FormId } from '../../domain/conjugation/types';
import type { Focus, Mode, PoolId, Setup } from './drill';
import { POOLS } from './drill';

/**
 * Verb Gym's only persistence: the best run per way of answering, the setup
 * used last, the (verb, tense) pairs to practise again ("my slips"), the
 * questions asked lately, and how each tense has gone over time. Local to the
 * device and account, never synced, never an XP or Session write — a game for
 * its own sake. Holds verb ids, tense ids and numbers only: never what was
 * typed or said.
 */

export interface Best {
  /** Most right answers in one run of at least `MIN_ANSWERS`. */
  correct: number;
  accuracy: number;
  stars: 0 | 1 | 2 | 3;
  /** Longest clean streak in any run. */
  streak: number;
}

interface WeakEntry {
  id: string;
  clean: number;
  at: number;
}

interface Tally {
  n: number;
  credit: number;
}

interface Stored {
  version: 1;
  bests: Record<string, Best>;
  last: Setup | null;
  weak: WeakEntry[];
  recent: string[];
  tallies: Partial<Record<FormId, Tally>>;
}

const EMPTY: Stored = { version: 1, bests: {}, last: null, weak: [], recent: [], tallies: {} };

/** A slip leaves "my slips" after this many clean answers in a row. */
export const CLEAN_TO_CLEAR = 2;
export const MAX_SLIPS = 80;
export const MAX_RECENT = 60;

const MODES: readonly Mode[] = ['type', 'say', 'hear', 'mixed'];
const FOCUSES: readonly Focus[] = ['any', 'slips'];

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function isBest(v: unknown): v is Best {
  if (!v || typeof v !== 'object') return false;
  const b = v as Record<string, unknown>;
  return isNum(b.correct) && isNum(b.accuracy) && isNum(b.streak) && (b.stars === 0 || b.stars === 1 || b.stars === 2 || b.stars === 3);
}

function isSetup(v: unknown): v is Setup {
  if (!v || typeof v !== 'object') return false;
  const s = v as Record<string, unknown>;
  return (
    MODES.includes(s.mode as Mode) &&
    LEVELS.includes(s.level as never) &&
    FOCUSES.includes(s.focus as Focus) &&
    POOLS.some(p => p.id === (s.pool as PoolId)) &&
    Array.isArray(s.forms) &&
    s.forms.every(f => FORMS.includes(f as FormId))
  );
}

function read(): Stored {
  const raw = storageGet<unknown>(STORAGE_KEYS.verbGym, EMPTY);
  if (!raw || typeof raw !== 'object' || (raw as Stored).version !== 1) return EMPTY;
  const r = raw as Partial<Stored>;
  const bests: Record<string, Best> = {};
  for (const [k, v] of Object.entries(r.bests ?? {})) if (isBest(v)) bests[k] = v;
  const weak = (Array.isArray(r.weak) ? r.weak : []).filter(
    (w): w is WeakEntry => !!w && typeof w.id === 'string' && isNum(w.clean) && isNum(w.at),
  );
  const recent = (Array.isArray(r.recent) ? r.recent : []).filter((id): id is string => typeof id === 'string');
  const tallies: Partial<Record<FormId, Tally>> = {};
  for (const [k, v] of Object.entries(r.tallies ?? {})) {
    const t = v as Tally;
    if (FORMS.includes(k as FormId) && t && isNum(t.n) && isNum(t.credit)) tallies[k as FormId] = { n: t.n, credit: t.credit };
  }
  return { version: 1, bests, last: isSetup(r.last) ? r.last : null, weak, recent, tallies };
}

const write = (next: Stored) => storageSet(STORAGE_KEYS.verbGym, next);

export const bestKey = (mode: Mode): string => mode;

export function getBest(mode: Mode): Best | null {
  return read().bests[bestKey(mode)] ?? null;
}

export function getLastSetup(): Setup | null {
  return read().last;
}

export function saveLastSetup(setup: Setup): void {
  // a single-verb drill is a one-off: the next visit starts from the usual setup
  const { only: _only, ...last } = setup;
  void _only;
  write({ ...read(), last });
}

export function getSlipIds(): Set<string> {
  return new Set(read().weak.map(w => w.id));
}

export function getRecent(): string[] {
  return read().recent;
}

export function noteRecent(key: string): void {
  const stored = read();
  write({ ...stored, recent: [...stored.recent.filter(k => k !== key), key].slice(-MAX_RECENT) });
}

/** How each tense has gone, over every run on this device. */
export function getTallies(): Partial<Record<FormId, Tally>> {
  return read().tallies;
}

export function recordTally(form: FormId, credit: number): void {
  const stored = read();
  const t = stored.tallies[form] ?? { n: 0, credit: 0 };
  write({ ...stored, tallies: { ...stored.tallies, [form]: { n: t.n + 1, credit: t.credit + credit } } });
}

/**
 * Keeps "my slips" honest: a miss adds the pair (or restarts its clean run), a
 * clean answer moves a listed pair towards leaving, and two in a row clear it.
 */
export function recordAttempt(id: string, clean: boolean, now = Date.now()): void {
  const stored = read();
  const existing = stored.weak.find(w => w.id === id);
  let weak = stored.weak.filter(w => w.id !== id);
  if (!clean) {
    weak.push({ id, clean: 0, at: now });
  } else if (existing) {
    if (existing.clean + 1 < CLEAN_TO_CLEAR) weak.push({ ...existing, clean: existing.clean + 1 });
  } else {
    return;
  }
  if (weak.length > MAX_SLIPS) weak = [...weak].sort((a, b) => b.at - a.at).slice(0, MAX_SLIPS);
  write({ ...stored, weak });
}

/** Stores the run's results where they beat the saved best. Returns what was beaten. */
export function recordRun(mode: Mode, run: { correct: number; accuracy: number; stars: 0 | 1 | 2 | 3; streak: number; counts: boolean }): { newStreak: boolean; newCorrect: boolean } {
  const stored = read();
  const key = bestKey(mode);
  const prev = stored.bests[key];
  const newStreak = run.streak > 0 && (!prev || run.streak > prev.streak);
  const newCorrect = run.counts && run.correct > 0 && (!prev || run.correct > prev.correct);
  if (!newStreak && !newCorrect) return { newStreak, newCorrect };
  const next: Best = {
    correct: newCorrect ? run.correct : prev?.correct ?? 0,
    accuracy: newCorrect ? Math.round(run.accuracy * 100) : prev?.accuracy ?? 0,
    stars: newCorrect ? run.stars : prev?.stars ?? 0,
    streak: newStreak ? run.streak : prev?.streak ?? 0,
  };
  write({ ...stored, bests: { ...stored.bests, [key]: next } });
  return { newStreak, newCorrect };
}
