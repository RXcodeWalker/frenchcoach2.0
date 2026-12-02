import { STORAGE_KEYS, storageGet, storageSet } from '../../../services/persistence/storage';
import { DEFAULT_SETTINGS, type LiveSettings } from '../types';

/** The host's last game setup, so the next game starts the same way. Nothing about players. */
export interface HostPrefs extends LiveSettings {
  /** null = every question in the deck. */
  count: number | null;
  shuffle: boolean;
}

export const DEFAULT_PREFS: HostPrefs = { ...DEFAULT_SETTINGS, count: 10, shuffle: true };

export const CHOICE_SECONDS = [10, 20, 30, 60] as const;
export const SAY_SECONDS = [20, 30, 45, 60] as const;
export const COUNTS = [5, 10, 15, 20] as const;

export function loadPrefs(): HostPrefs {
  try {
    const v = storageGet<Partial<HostPrefs> | null>(STORAGE_KEYS.classeLiveHost, null);
    if (!v || typeof v !== 'object') return DEFAULT_PREFS;
    return {
      choiceSeconds: CHOICE_SECONDS.includes(v.choiceSeconds as never) ? (v.choiceSeconds as number) : DEFAULT_PREFS.choiceSeconds,
      saySeconds: SAY_SECONDS.includes(v.saySeconds as never) ? (v.saySeconds as number) : DEFAULT_PREFS.saySeconds,
      names: v.names === 'generated' ? 'generated' : 'free',
      count: v.count === null ? null : COUNTS.includes(v.count as never) ? (v.count as number) : DEFAULT_PREFS.count,
      shuffle: typeof v.shuffle === 'boolean' ? v.shuffle : true,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(prefs: HostPrefs): void {
  try {
    storageSet(STORAGE_KEYS.classeLiveHost, prefs);
  } catch {
    /* not saved: next game starts from the defaults */
  }
}
