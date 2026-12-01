import { RULES } from '../../domain/gender/rules';
import { isCracked } from '../gameKit/store';

/**
 * "The case file": how many of the rules the learner has cracked, and the rank
 * that earns. A rule is cracked when most of its last answers were right and
 * unaided (`gameKit/store.ts`). The rank names and thresholds are a game
 * device chosen for this app (UNVALIDATED), nothing more.
 */

export const RANKS: readonly { name: string; from: number }[] = [
  { name: 'Rookie', from: 0 },
  { name: 'Constable', from: 4 },
  { name: 'Detective', from: 12 },
  { name: 'Inspector', from: 24 },
  { name: 'Chief Inspector', from: 38 },
];

export const RULE_COUNT = RULES.length;

export function crackedRuleIds(trails: Readonly<Record<string, string>>): string[] {
  return RULES.filter(r => isCracked(trails[r.id])).map(r => r.id);
}

export interface Rank {
  name: string;
  cracked: number;
  total: number;
  /** The next rank and how many more rules it needs; null at the top. */
  next: { name: string; needs: number } | null;
}

export function rankFor(cracked: number): Rank {
  let index = 0;
  RANKS.forEach((r, i) => {
    if (cracked >= r.from) index = i;
  });
  const upcoming = RANKS[index + 1];
  return {
    name: RANKS[index].name,
    cracked,
    total: RULE_COUNT,
    next: upcoming ? { name: upcoming.name, needs: upcoming.from - cracked } : null,
  };
}
