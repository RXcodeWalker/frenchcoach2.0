import { RULES, ruleOf } from '../../domain/gender/rules';
import type { Gender, GenderLevel, Noun, Rule, Strength } from '../../domain/gender/types';
import { NOUNS } from './nouns';
import { TWINS } from './twins';

export { NOUNS, TWINS, RULES, ruleOf };
export type { Gender, GenderLevel, Noun, Rule, Strength };
export type { Twin } from '../../domain/gender/types';

export const GENDER_LEVELS: readonly GenderLevel[] = ['A1', 'A2', 'B1'];
export const nounById: ReadonlyMap<string, Noun> = new Map(NOUNS.map(n => [n.id, n]));
