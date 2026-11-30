import { makeVerb, type VerbSpec } from '../../domain/conjugation/verb';
import type { Level, Verb } from '../../domain/conjugation/types';
import { ER_VERBS } from './er';
import { IR_VERBS, RE_VERBS } from './irRe';
import { IRREGULAR_VERBS } from './irregular';
import { REFLEXIVE_VERBS } from './reflexive';

/**
 * The verb list Verb Gym drills (docs/systems/verb-gym.md). Written for this
 * app — no outside table (docs/decisions/0017-verb-data-is-written-in-house.md).
 * Infinitives are permanent ids: "my slips" and the learner's record refer to them.
 */

export function parseVerbLine(line: string): VerbSpec {
  const [inf, en, level, model, flags] = line.split('|');
  return [inf, en, level as Level, model || undefined, flags || undefined];
}

export const VERB_LINES: readonly string[] = [
  ...ER_VERBS,
  ...IR_VERBS,
  ...RE_VERBS,
  ...IRREGULAR_VERBS,
  ...REFLEXIVE_VERBS,
];

export const VERBS: readonly Verb[] = VERB_LINES.map(line => makeVerb(parseVerbLine(line)));

const BY_INF = new Map(VERBS.map(v => [v.inf, v] as const));

export function findVerb(inf: string): Verb | undefined {
  return BY_INF.get(inf);
}

const ORDER: Record<Level, number> = { A1: 0, A2: 1, B1: 2, B2: 3 };

/** Verbs at this level or easier. */
export function verbsUpTo(level: Level): Verb[] {
  return VERBS.filter(v => ORDER[v.level] <= ORDER[level]);
}
