/**
 * Scoring and stars shared by the two drill games (Gender Detective, Number
 * Blitz). Points are a game score, never styled as XP, and nothing here is
 * stored or sent anywhere.
 */

/** Points for a right answer: 10, plus 2 for each answer in a row already (up to five). */
export function streakBonus(streakBefore: number): number {
  return Math.min(Math.max(streakBefore, 0), 5) * 2;
}

/** 3 stars for a clean round, 2 for four in five, 1 for half. */
export function starsFromAccuracy(accuracy: number, answered: number): 0 | 1 | 2 | 3 {
  if (answered === 0) return 0;
  if (accuracy >= 0.999) return 3;
  if (accuracy >= 0.8) return 2;
  if (accuracy >= 0.5) return 1;
  return 0;
}

/** Beat-the-clock rounds count right answers: the pace is the challenge. */
export function starsFromCount(right: number, thresholds: readonly [number, number, number]): 0 | 1 | 2 | 3 {
  if (right >= thresholds[2]) return 3;
  if (right >= thresholds[1]) return 2;
  if (right >= thresholds[0]) return 1;
  return 0;
}

/** m:ss for a clock that counts down. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export interface Tracked {
  /** Perfect answers in a row since the last slip. */
  clean: number;
  at: number;
}

/** A line leaves "my case file" after this many right answers in a row. */
export const CLEAN_TO_CLEAR = 2;
export const MAX_SLIPS = 60;
export const MAX_RECENT = 40;
