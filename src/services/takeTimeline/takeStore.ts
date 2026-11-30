/**
 * Pronunciation Lab "then and now" — the learner's own earlier recordings of the
 * same sentence, kept on THIS device so they can hear September next to today
 * (plan `docs/plans/then-and-now-takes.md`).
 *
 * The one exception to "app state flows through AppContext" for this data, and
 * why: it is new data with exactly one reader (the Lab's "then and now" view),
 * audio does not fit localStorage, and an index held in the reducer AND in
 * IndexedDB could dangle when the browser clears one of them. So — like
 * `labStore` (its own store) and `savedAnswers` (audio in IndexedDB) — it is one
 * account-scoped IndexedDB database of its own (`frenchcoach-takes`, not
 * `frenchcoach-offline`: `savedAnswers` opens that one at version 1).
 *
 * Rules, all pinned by `takeStore.test.ts` / `takeTimelinePrivacy.test.ts`:
 *  - a guest (or an unset scope) writes and reads nothing — the backend is not
 *    even opened — so nothing is left behind for the next guest on a shared device;
 *  - every row carries its account scope and every read filters on the active
 *    one: signing out hides an account's takes, it does not delete them (the
 *    point is "September"); `deleteMyAccount()` erases them (`deleteTakesFor`);
 *  - what is kept is decided by the pure `domain/pronunciation/lab/takeTimeline.ts`;
 *  - never synced, never in a request body, an analytics property or a log. The
 *    only thing that leaves this module is a Blob handed to the local player.
 *
 * Browsers may clear IndexedDB (Safari after a week unused, Chrome under storage
 * pressure). `persist()` is asked for once, best-effort; a tiny scoped marker
 * (a count and a start day) lets the screen say so honestly when it happens.
 */
import {
  STORAGE_KEYS,
  getStorageScope,
  isAccountScope,
  storageGet,
  storageRemove,
  storageSet,
} from '../persistence/storage';
import { localDay } from '../../domain/pronunciation/lab/trickyWords';
import {
  TIMELINE_LIMITS,
  evictionSuspected,
  isTakeMeta,
  nextMarker,
  parseMarker,
  planKeep,
  sentenceKey,
  type TakeMeta,
} from '../../domain/pronunciation/lab/takeTimeline';

interface StoredTake extends TakeMeta {
  /** Account scope: the Supabase user id. Never 'guest'. */
  scope: string;
}

export interface TakeBackend {
  put(meta: StoredTake, audio: ArrayBuffer): Promise<void>;
  allMeta(): Promise<StoredTake[]>;
  meta(id: string): Promise<StoredTake | undefined>;
  audio(id: string): Promise<ArrayBuffer | undefined>;
  delete(id: string): Promise<void>;
}

// ── Backends ───────────────────────────────────────────────────────────────────

const DB_NAME = 'frenchcoach-takes';
const META = 'meta';
const AUDIO = 'audio';

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export function indexedDbBackend(factory: IDBFactory = indexedDB): TakeBackend {
  let dbPromise: Promise<IDBDatabase> | null = null;
  const db = () => {
    dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
      const open = factory.open(DB_NAME, 1);
      open.onupgradeneeded = () => {
        const d = open.result;
        if (!d.objectStoreNames.contains(META)) d.createObjectStore(META, { keyPath: 'id' });
        if (!d.objectStoreNames.contains(AUDIO)) d.createObjectStore(AUDIO);
      };
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => {
        dbPromise = null;
        reject(open.error);
      };
    });
    return dbPromise;
  };
  return {
    async put(meta, audio) {
      const tx = (await db()).transaction([META, AUDIO], 'readwrite');
      tx.objectStore(META).put(meta);
      tx.objectStore(AUDIO).put(audio, meta.id);
      await done(tx);
    },
    async allMeta() {
      return request((await db()).transaction(META, 'readonly').objectStore(META).getAll()) as Promise<StoredTake[]>;
    },
    async meta(id) {
      return request((await db()).transaction(META, 'readonly').objectStore(META).get(id)) as Promise<StoredTake | undefined>;
    },
    async audio(id) {
      return request((await db()).transaction(AUDIO, 'readonly').objectStore(AUDIO).get(id)) as Promise<ArrayBuffer | undefined>;
    },
    async delete(id) {
      const tx = (await db()).transaction([META, AUDIO], 'readwrite');
      tx.objectStore(META).delete(id);
      tx.objectStore(AUDIO).delete(id);
      await done(tx);
    },
  };
}

export function memoryBackend(): TakeBackend {
  const metas = new Map<string, StoredTake>();
  const audios = new Map<string, ArrayBuffer>();
  return {
    async put(meta, audio) { metas.set(meta.id, meta); audios.set(meta.id, audio); },
    async allMeta() { return [...metas.values()]; },
    async meta(id) { return metas.get(id); },
    async audio(id) { return audios.get(id); },
    async delete(id) { metas.delete(id); audios.delete(id); },
  };
}

let backend: TakeBackend | null = null;
function store(): TakeBackend {
  backend ??= typeof indexedDB !== 'undefined' ? indexedDbBackend() : memoryBackend();
  return backend;
}

/** Tests only. */
export function setTakeBackend(next: TakeBackend | null): void {
  backend = next;
  persistAsked = false;
}

// ── Change notifications ───────────────────────────────────────────────────────

const listeners = new Set<() => void>();
function notify(): void {
  for (const l of [...listeners]) l();
}
export function subscribeTakeTimeline(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// ── Scope ──────────────────────────────────────────────────────────────────────

/** The signed-in account's scope, or null for a guest / unset scope (which keep nothing). */
function accountScope(): string | null {
  return isAccountScope() ? getStorageScope() : null;
}

/** True when this device may keep and show takes for the current account (never for a guest). */
export function takeTimelineAvailable(): boolean {
  return accountScope() !== null;
}

/** Writes run one at a time: each plans against what the previous one left. */
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

let persistAsked = false;
function askToPersist(): void {
  if (persistAsked) return;
  persistAsked = true;
  try {
    void navigator.storage?.persist?.().catch(() => {});
  } catch {
    // best effort only
  }
}

function plain(row: StoredTake): TakeMeta {
  return { id: row.id, sentenceKey: row.sentenceKey, text: row.text, day: row.day, bytes: row.bytes, mime: row.mime };
}

async function rowsFor(scope: string): Promise<StoredTake[]> {
  return (await store().allMeta()).filter((r) => r.scope === scope && isTakeMeta(r));
}

function writeMarker(kept: readonly TakeMeta[], today: string): void {
  const next = nextMarker(parseMarker(storageGet<unknown>(STORAGE_KEYS.takeTimeline, null)), kept, today);
  if (next) storageSet(STORAGE_KEYS.takeTimeline, next);
  else storageRemove(STORAGE_KEYS.takeTimeline);
}

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// ── Public API ─────────────────────────────────────────────────────────────────

export interface KeepTakeInput {
  /** The sentence the learner was trying to say (as practised). */
  text: string;
  audio: Blob;
  now?: Date;
}

/**
 * Keeps one accepted scripted sentence take, applying the retention rules.
 * Resolves true when it is stored. Never throws and never blocks practice: a
 * guest, a refused size, a full quota or a broken IndexedDB just resolve false.
 */
export function keepTake(input: KeepTakeInput): Promise<boolean> {
  const scope = accountScope();
  if (scope === null) return Promise.resolve(false);
  const key = sentenceKey(input.text);
  const bytes = input.audio.size;
  if (!key || bytes <= 0 || bytes > TIMELINE_LIMITS.clipBytes) return Promise.resolve(false);
  const day = localDay(input.now ?? new Date());
  const meta: StoredTake = {
    id: newId(),
    scope,
    sentenceKey: key,
    text: input.text.normalize('NFC').replace(/\s+/g, ' ').trim(),
    day,
    bytes,
    mime: input.audio.type || 'audio/wav',
  };
  return serial(async () => {
    try {
      const buffer = await input.audio.arrayBuffer();
      // Signed out (or switched account) while the take was being read: keep nothing.
      if (accountScope() !== scope) return false;
      const existing = await rowsFor(scope);
      const plan = planKeep(existing.map(plain), plain(meta));
      const kept = !plan.drop.some((d) => d.id === meta.id);
      if (kept) await store().put(meta, buffer);
      for (const gone of plan.drop) if (gone.id !== meta.id) await store().delete(gone.id);
      writeMarker(plan.keep, day);
      if (kept) askToPersist();
      notify();
      return kept;
    } catch {
      return false;
    }
  });
}

/** The current account's kept takes, any order. Empty for a guest. */
export async function listTakes(): Promise<TakeMeta[]> {
  const scope = accountScope();
  if (scope === null) return [];
  try {
    return (await rowsFor(scope)).map(plain);
  } catch {
    return [];
  }
}

/** One kept take's recording, for the local player. Null if it is not this account's or is gone. */
export async function getTakeAudio(id: string): Promise<Blob | null> {
  const scope = accountScope();
  if (scope === null) return null;
  try {
    const row = await store().meta(id);
    if (!row || row.scope !== scope) return null;
    const buffer = await store().audio(id);
    return buffer ? new Blob([buffer], { type: row.mime }) : null;
  } catch {
    return null;
  }
}

export interface TimelineStatus {
  takes: TakeMeta[];
  /** The marker says takes were kept here, but none are left: the browser cleared them. */
  evicted: boolean;
}

export async function timelineStatus(): Promise<TimelineStatus> {
  const takes = await listTakes();
  if (accountScope() === null) return { takes, evicted: false };
  return { takes, evicted: evictionSuspected(parseMarker(storageGet<unknown>(STORAGE_KEYS.takeTimeline, null)), takes) };
}

/** The learner has seen the "your browser cleared them" note. */
export function acknowledgeEviction(): void {
  if (accountScope() === null) return;
  storageRemove(STORAGE_KEYS.takeTimeline);
  notify();
}

async function deleteWhere(scope: string, match: (row: StoredTake) => boolean): Promise<void> {
  for (const row of await rowsFor(scope)) if (match(row)) await store().delete(row.id);
}

/** Deletes every kept take of one sentence (the learner's own choice). */
export function deleteSentenceTakes(key: string): Promise<void> {
  const scope = accountScope();
  if (scope === null) return Promise.resolve();
  return serial(async () => {
    try {
      await deleteWhere(scope, (r) => r.sentenceKey === key);
      writeMarker(await listTakes(), localDay(new Date()));
    } catch {
      // nothing more to do: the list re-reads what is really there
    }
    notify();
  });
}

/** Deletes every kept take of the current account (the learner's own choice). */
export function deleteAllTakes(): Promise<void> {
  const scope = accountScope();
  if (scope === null) return Promise.resolve();
  return serial(async () => {
    try {
      await deleteWhere(scope, () => true);
    } catch {
      // see above
    }
    storageRemove(STORAGE_KEYS.takeTimeline);
    notify();
  });
}

/** Every take of one account scope, whoever is active (account deletion: `accountService.deleteMyAccount`). */
export function deleteTakesFor(scope: string): Promise<void> {
  if (!scope || scope === 'guest') return Promise.resolve();
  return serial(async () => {
    await deleteWhere(scope, () => true);
    notify();
  });
}
