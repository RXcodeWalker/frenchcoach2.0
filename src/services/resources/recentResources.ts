import { STORAGE_KEYS, storageGet, storageRemove, storageSet } from '../persistence/storage';

export interface RecentResource {
  path: string;
  title: string;
  group?: string;
  viewedAt: number;
}

export const MAX_RECENT_RESOURCES = 5;

const IGNORED_PATHS = new Set(['/', '/welcome', '/login', '/privacy', '/terms', '/unsubscribe', '/resources']);

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
}

function isValidEntry(value: unknown): value is RecentResource {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.path === 'string' &&
    item.path.startsWith('/') &&
    typeof item.title === 'string' &&
    item.title.length > 0 &&
    typeof item.viewedAt === 'number' &&
    Number.isFinite(item.viewedAt)
  );
}

/** Returns the learner's most recently visited study guides and reference pages, newest first. */
export function getRecentResources(): RecentResource[] {
  if (!isBrowser()) return [];
  const raw = storageGet<unknown>(STORAGE_KEYS.recentResources, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter(isValidEntry).slice(0, MAX_RECENT_RESOURCES);
}

/** Records a visit to a guide or reference resource for quick return on Home and /resources. */
export function recordRecentResource(entry: { path: string; title: string; group?: string }, now = Date.now()): void {
  if (!isBrowser()) return;
  const cleanPath = entry.path.split(/[?#]/)[0];
  if (!cleanPath || !cleanPath.startsWith('/') || IGNORED_PATHS.has(cleanPath)) return;
  const cleanTitle = entry.title.trim();
  if (!cleanTitle) return;

  const existing = getRecentResources().filter((item) => item.path !== cleanPath);
  const next: RecentResource[] = [
    {
      path: cleanPath,
      title: cleanTitle,
      ...(entry.group ? { group: entry.group } : {}),
      viewedAt: now,
    },
    ...existing,
  ].slice(0, MAX_RECENT_RESOURCES);

  storageSet(STORAGE_KEYS.recentResources, next);
}

/** Clears the learner's recently viewed resources list. */
export function clearRecentResources(): void {
  if (!isBrowser()) return;
  storageRemove(STORAGE_KEYS.recentResources);
}
