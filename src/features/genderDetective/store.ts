import { STORAGE_KEYS } from '../../services/persistence/storage';
import { GENDER_LEVELS } from '../../data/genderDetective';
import type { GenderLevel } from '../../data/genderDetective';
import { createGameStore } from '../gameKit/store';
import { FOCUSES, MODES, PACES, type Focus, type Mode, type Pace, type Setup } from './engine';

function isSetup(v: unknown): v is Setup {
  if (!v || typeof v !== 'object') return false;
  const s = v as Record<string, unknown>;
  return (
    MODES.includes(s.mode as Mode) &&
    PACES.includes(s.pace as Pace) &&
    FOCUSES.includes(s.focus as Focus) &&
    GENDER_LEVELS.includes(s.level as GenderLevel) &&
    (s.ruleId === null || typeof s.ruleId === 'string')
  );
}

/** Gender Detective's only persistence: see `features/gameKit/store.ts`. Holds noun ids, rule ids and numbers, nothing typed. */
export const store = createGameStore<Setup>(STORAGE_KEYS.genderDetective, isSetup);

export const bestKey = (setup: Pick<Setup, 'mode' | 'pace' | 'level'>): string => `${setup.mode}:${setup.pace}:${setup.level}`;
