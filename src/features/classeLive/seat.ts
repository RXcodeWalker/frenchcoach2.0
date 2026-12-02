import { STORAGE_KEYS, storageGet, storageRemove, storageSet } from '../../services/persistence/storage';
import type { Seat } from '../../services/classeLive/liveApi';

/**
 * This phone's seat in a game, so a refresh, a locked screen or a closed tab rejoins as the same
 * player with the same score. Device-scoped (a player has no account); a seat older than 12 hours
 * is forgotten, as the server stops taking an idle game by then.
 */
interface StoredSeat extends Seat {
  savedAt: number;
}

const MAX_AGE_MS = 12 * 60 * 60 * 1000;

function isSeat(v: unknown): v is StoredSeat {
  if (!v || typeof v !== 'object') return false;
  const s = v as Record<string, unknown>;
  return ['gameId', 'playerId', 'secret', 'nickname', 'code'].every((k) => typeof s[k] === 'string') && typeof s.savedAt === 'number';
}

export function loadSeat(now = Date.now()): Seat | null {
  try {
    const v = storageGet<unknown>(STORAGE_KEYS.classeLiveSeat, null);
    if (!isSeat(v) || now - v.savedAt > MAX_AGE_MS) return null;
    return { gameId: v.gameId, playerId: v.playerId, secret: v.secret, nickname: v.nickname, code: v.code };
  } catch {
    return null;
  }
}

export function saveSeat(seat: Seat): void {
  try {
    storageSet(STORAGE_KEYS.classeLiveSeat, { ...seat, savedAt: Date.now() });
  } catch {
    /* private mode: the seat lasts as long as the page */
  }
}

export function clearSeat(): void {
  try {
    storageRemove(STORAGE_KEYS.classeLiveSeat);
  } catch {
    /* nothing to clear */
  }
}
