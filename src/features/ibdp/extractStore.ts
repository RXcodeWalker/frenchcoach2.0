/**
 * The HL oral's extract library, kept on this device (ibdp §7, §11): the learner's two works and the extracts they pasted.
 * A store of its own, read only by the IB oral screens — not AppContext, so it stays out of the startup bundle (the Pronunciation
 * Lab's `labStore` is the precedent). Account-scoped localStorage (`frenchCoach_ibdpExtracts`), never synced; `deleteMyAccount()` removes
 * the key. Re-reads when the scoped key or its raw value changes, so another tab and an account switch are followed.
 * Edits are validated (`extracts.ts`): an invalid one, an unreadable stored value, or a write that did not stick returns false.
 */
import { useSyncExternalStore } from 'react';
import { STORAGE_KEYS, matchesScopedKey, scopedKey, storageRemove, storageSet } from '../../services/persistence/storage';
import {
  addExtract, addWork, parseExtractLibrary, removeExtract, removeWork, updateExtract, updateWork,
  type IbdpExtract, type IbdpExtractLibrary, type IbdpWork,
} from './extracts';

let listeners = new Set<() => void>();
let cache: { key: string; raw: string | null; value: IbdpExtractLibrary | null } | null = null;

const readRaw = (key: string): string | null => {
  try { return localStorage.getItem(key); } catch { return null; }
};

/** The saved library, or `null` (none, unreadable or invalid). Stable between changes. */
export function loadExtractLibrary(): IbdpExtractLibrary | null {
  const key = scopedKey(STORAGE_KEYS.ibdpExtracts);
  const raw = readRaw(key);
  if (cache && cache.key === key && cache.raw === raw) return cache.value;
  let value: IbdpExtractLibrary | null = null;
  if (raw !== null) {
    try { value = parseExtractLibrary(JSON.parse(raw)); } catch { value = null; }
  }
  cache = { key, raw, value };
  return value;
}

/** Stored value that is not a library shape at all (bad JSON, wrong type): an edit must not write over it. */
function storedIsUnreadable(raw: string | null): boolean {
  if (raw === null) return false;
  try {
    const v = JSON.parse(raw) as { works?: unknown; extracts?: unknown } | null;
    return !(v && typeof v === 'object' && Array.isArray(v.works) && Array.isArray(v.extracts));
  } catch {
    return true;
  }
}

/** True only when the edit is valid AND the new value is really in storage afterwards (a full or blocked store reads back differently). */
function commit(next: IbdpExtractLibrary | null): boolean {
  if (next === null) return false; // an invalid edit changes nothing
  const key = scopedKey(STORAGE_KEYS.ibdpExtracts);
  if (storedIsUnreadable(readRaw(key))) return false; // never overwrite what we cannot read
  const keep = next.works.length > 0;
  if (keep) storageSet(STORAGE_KEYS.ibdpExtracts, next);
  else storageRemove(STORAGE_KEYS.ibdpExtracts);
  const after = readRaw(key);
  const saved = keep ? after === JSON.stringify(next) : after === null;
  for (const l of [...listeners]) l();
  return saved;
}

export const addLibraryWork = (work: IbdpWork) => commit(addWork(loadExtractLibrary(), work));
export const updateLibraryWork = (work: IbdpWork) => commit(updateWork(loadExtractLibrary(), work));
export const removeLibraryWork = (workId: string) => commit(removeWork(loadExtractLibrary(), workId));
export const addLibraryExtract = (extract: IbdpExtract) => commit(addExtract(loadExtractLibrary(), extract));
export const updateLibraryExtract = (extract: IbdpExtract) => commit(updateExtract(loadExtractLibrary(), extract));
export const removeLibraryExtract = (extractId: string) => commit(removeExtract(loadExtractLibrary(), extractId));

export function subscribeExtractLibrary(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || matchesScopedKey(e.key, STORAGE_KEYS.ibdpExtracts)) listener();
  };
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

/** The library, re-rendering on an edit here or in another tab. */
export const useExtractLibrary = (): IbdpExtractLibrary | null => useSyncExternalStore(subscribeExtractLibrary, loadExtractLibrary, loadExtractLibrary);

/** Test seam. */
export function resetExtractStoreForTests(): void {
  listeners = new Set();
  cache = null;
}
