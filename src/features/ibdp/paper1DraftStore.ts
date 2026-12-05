/**
 * The Paper 1 writing studio's one draft, kept on this device (ibdp §5, §11): which task and text type the learner chose, what
 * they have written so far and how long they have spent. A store of its own, read only by `/ib/writing` — not AppContext, so it
 * stays out of the startup bundle (`extractStore` is the precedent). Account-scoped localStorage (`frenchCoach_ibdpPaper1Draft`),
 * never synced; `deleteMyAccount()` removes the key. Re-reads when the scoped key or its raw value changes, so another tab and an
 * account switch are followed. Only one draft exists: saving replaces it.
 *
 * A stored value this file cannot read (bad JSON, wrong shape) is never written over; `discardPaper1Draft` is the learner's own,
 * explicit way out. A save returns true only when the new value is really in storage afterwards (a full or blocked store reads back
 * differently).
 */
import { useSyncExternalStore } from 'react';
import type { Level } from '../../domain/ibdp';
import { STORAGE_KEYS, matchesScopedKey, scopedKey, storageRemove, storageSet } from '../../services/persistence/storage';

/** The backend's `RESPONSE_MAX_CHARS`. */
export const PAPER1_MAX_CHARS = 6000;
/** The backend's `elapsed_sec` bound (4 hours). */
export const PAPER1_MAX_ELAPSED_SEC = 4 * 3600;

export interface Paper1Draft {
  level: Level;
  taskId: string;
  textTypeId: string;
  text: string;
  /** Seconds spent with the writing screen open (counted by the screen, saved with the text). */
  elapsedSec: number;
}

let listeners = new Set<() => void>();
let cache: { key: string; raw: string | null; value: Paper1Draft | null } | null = null;

const readRaw = (key: string): string | null => {
  try { return localStorage.getItem(key); } catch { return null; }
};

const isRec = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const idOk = (v: unknown): v is string => typeof v === 'string' && v.length >= 1 && v.length <= 64;

/** Strict: every field must be exactly right, or the draft is not a draft. */
export function parsePaper1Draft(v: unknown): Paper1Draft | null {
  if (!isRec(v)) return null;
  const { level, taskId, textTypeId, text, elapsedSec } = v;
  if (level !== 'SL' && level !== 'HL') return null;
  if (!idOk(taskId) || !idOk(textTypeId) || typeof text !== 'string' || text.length > PAPER1_MAX_CHARS) return null;
  if (typeof elapsedSec !== 'number' || !Number.isInteger(elapsedSec) || elapsedSec < 0 || elapsedSec > PAPER1_MAX_ELAPSED_SEC) return null;
  return { level, taskId, textTypeId, text, elapsedSec };
}

/** The saved draft, or `null` (none, unreadable or invalid). Stable between changes. */
export function loadPaper1Draft(): Paper1Draft | null {
  const key = scopedKey(STORAGE_KEYS.ibdpPaper1Draft);
  const raw = readRaw(key);
  if (cache && cache.key === key && cache.raw === raw) return cache.value;
  let value: Paper1Draft | null = null;
  if (raw !== null) {
    try { value = parsePaper1Draft(JSON.parse(raw)); } catch { value = null; }
  }
  cache = { key, raw, value };
  return value;
}

/** Something is stored under the key that is not a draft: a save must not write over it. */
export function paper1DraftUnreadable(): boolean {
  return readRaw(scopedKey(STORAGE_KEYS.ibdpPaper1Draft)) !== null && loadPaper1Draft() === null;
}

const notify = () => { for (const l of [...listeners]) l(); };

/** The stored value as it is right now (`null` when nothing is stored): what a tab remembers to detect another tab's write. */
export const paper1DraftRaw = (): string | null => readRaw(scopedKey(STORAGE_KEYS.ibdpPaper1Draft));

/**
 * Replaces the draft. False for an invalid draft, an unreadable stored value, a write that did not stick, or, when
 * `expectedRaw` is given (a string or `null` for "nothing stored"), a stored value that is no longer exactly what the
 * caller last read or wrote (another tab changed or discarded it: nothing is written, so it is neither overwritten nor resurrected).
 */
export function savePaper1Draft(draft: Paper1Draft, expectedRaw?: string | null): boolean {
  const next = parsePaper1Draft(draft);
  if (next === null) return false;
  if (expectedRaw !== undefined && paper1DraftRaw() !== expectedRaw) return false;
  if (paper1DraftUnreadable()) return false;
  storageSet(STORAGE_KEYS.ibdpPaper1Draft, next);
  const saved = paper1DraftRaw() === JSON.stringify(next);
  notify();
  return saved;
}

/** The learner's own decision to drop the draft (also the way out of an unreadable one). True when nothing is left stored. */
export function discardPaper1Draft(): boolean {
  storageRemove(STORAGE_KEYS.ibdpPaper1Draft);
  const gone = readRaw(scopedKey(STORAGE_KEYS.ibdpPaper1Draft)) === null;
  notify();
  return gone;
}

export function subscribePaper1Draft(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || matchesScopedKey(e.key, STORAGE_KEYS.ibdpPaper1Draft)) listener();
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

/** The draft, re-rendering on a save here or in another tab. */
export const usePaper1Draft = (): Paper1Draft | null => useSyncExternalStore(subscribePaper1Draft, loadPaper1Draft, loadPaper1Draft);

/** Test seam. */
export function resetPaper1DraftStoreForTests(): void {
  listeners = new Set();
  cache = null;
}
