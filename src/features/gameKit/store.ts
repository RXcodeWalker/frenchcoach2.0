import { storageGet, storageSet } from '../../services/persistence/storage';
import { CLEAN_TO_CLEAR, MAX_RECENT, MAX_SLIPS } from './scoring';

/**
 * The local record the drill games keep, one payload per game under its own
 * storage key: personal bests, the setup used last, the questions to practise
 * again ("my case file"), the ones shown lately, and how each kind of question
 * has been going. It is local to the device and account, never synced, never an
 * XP or Session write — and it holds ids and numbers only, never what the
 * learner typed.
 */

export interface Best {
  score: number;
  stars: 0 | 1 | 2 | 3;
  /** Whole percent. */
  accuracy: number;
}

interface SlipEntry {
  id: string;
  /** Right answers in a row since the last miss. */
  clean: number;
  /** When it was last missed: the oldest goes first when the list is full. */
  at: number;
}

interface Stored<S> {
  version: 1;
  bests: Record<string, Best>;
  last: S | null;
  weak: SlipEntry[];
  recent: string[];
  /** Per kind of question, the last results as '1' (right, unaided) and '0', oldest first. */
  trails: Record<string, string>;
}

/** How many recent results a trail keeps, and how many it needs before it counts as "cracked". */
export const TRAIL_LENGTH = 12;
export const TRAIL_MIN = 5;
export const TRAIL_PASS = 0.8;

/** A kind of question counts as cracked when most of its last answers were right and unaided. */
export function isCracked(trail: string | undefined): boolean {
  if (!trail || trail.length < TRAIL_MIN) return false;
  const right = [...trail].filter(c => c === '1').length;
  return right / trail.length >= TRAIL_PASS;
}

export type Outcome = 'miss' | 'clean' | 'assisted';

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function isBest(v: unknown): v is Best {
  if (!v || typeof v !== 'object') return false;
  const b = v as Record<string, unknown>;
  return isNum(b.score) && isNum(b.accuracy) && (b.stars === 0 || b.stars === 1 || b.stars === 2 || b.stars === 3);
}

export interface GameStore<S> {
  getBest(key: string): Best | null;
  recordBest(key: string, result: Best): boolean;
  getLast(): S | null;
  saveLast(last: S): void;
  getSlipIds(): Set<string>;
  getRecentIds(): Set<string>;
  noteRecent(ids: readonly string[]): void;
  /** A miss adds the question, a clean answer moves a listed one towards leaving, an assisted one changes nothing. */
  recordOutcome(id: string, outcome: Outcome, now?: number): void;
  getTrails(): Record<string, string>;
  recordTrail(bucket: string, right: boolean): void;
}

export function createGameStore<S>(storageKey: string, isSetup: (v: unknown) => v is S): GameStore<S> {
  const empty: Stored<S> = { version: 1, bests: {}, last: null, weak: [], recent: [], trails: {} };

  function read(): Stored<S> {
    const raw = storageGet<unknown>(storageKey, empty);
    if (!raw || typeof raw !== 'object' || (raw as Stored<S>).version !== 1) return empty;
    const r = raw as Partial<Stored<S>>;
    const bests: Record<string, Best> = {};
    for (const [k, v] of Object.entries(r.bests ?? {})) if (isBest(v)) bests[k] = v;
    const weak = (Array.isArray(r.weak) ? r.weak : []).filter(
      (w): w is SlipEntry => !!w && typeof w.id === 'string' && isNum(w.clean) && isNum(w.at),
    );
    const recent = (Array.isArray(r.recent) ? r.recent : []).filter((id): id is string => typeof id === 'string');
    const trails: Record<string, string> = {};
    for (const [k, v] of Object.entries(r.trails ?? {})) if (typeof v === 'string' && /^[01]{1,64}$/.test(v)) trails[k] = v.slice(-TRAIL_LENGTH);
    return { version: 1, bests, last: isSetup(r.last) ? r.last : null, weak, recent, trails };
  }

  const write = (next: Stored<S>) => storageSet(storageKey, next);

  return {
    getBest: key => read().bests[key] ?? null,
    recordBest(key, result) {
      if (result.score <= 0) return false;
      const stored = read();
      const previous = stored.bests[key];
      if (previous && previous.score >= result.score) return false;
      write({ ...stored, bests: { ...stored.bests, [key]: result } });
      return true;
    },
    getLast: () => read().last,
    saveLast: last => write({ ...read(), last }),
    getSlipIds: () => new Set(read().weak.map(w => w.id)),
    getRecentIds: () => new Set(read().recent),
    noteRecent(ids) {
      const stored = read();
      const kept = stored.recent.filter(id => !ids.includes(id));
      write({ ...stored, recent: [...kept, ...ids].slice(-MAX_RECENT) });
    },
    recordOutcome(id, outcome, now = Date.now()) {
      if (outcome === 'assisted') return;
      const stored = read();
      const existing = stored.weak.find(w => w.id === id);
      let weak = stored.weak.filter(w => w.id !== id);
      if (outcome === 'miss') {
        weak.push({ id, clean: 0, at: now });
      } else if (existing) {
        if (existing.clean + 1 < CLEAN_TO_CLEAR) weak.push({ ...existing, clean: existing.clean + 1 });
      } else {
        return;
      }
      if (weak.length > MAX_SLIPS) weak = [...weak].sort((a, b) => b.at - a.at).slice(0, MAX_SLIPS);
      write({ ...stored, weak });
    },
    getTrails: () => read().trails,
    recordTrail(bucket, right) {
      const stored = read();
      const trail = `${stored.trails[bucket] ?? ''}${right ? '1' : '0'}`.slice(-TRAIL_LENGTH);
      write({ ...stored, trails: { ...stored.trails, [bucket]: trail } });
    },
  };
}
