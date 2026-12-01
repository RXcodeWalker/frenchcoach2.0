import { NOUNS, RULES, ruleOf } from '../../data/genderDetective';
import type { Noun, Rule } from '../../data/genderDetective';
import { breaksRule } from '../../domain/gender/rules';

/** What the field guide lists, worked out from the same rules and bank the game draws on. */

export type GuideFilter = 'all' | 'm' | 'f' | 'tricky' | 'meaning';
export const GUIDE_FILTERS: readonly GuideFilter[] = ['all', 'm', 'f', 'tricky', 'meaning'];

export interface GuideRow {
  rule: Rule;
  /** A few words that show the rule at work. */
  examples: Noun[];
  /** Every word in the bank that breaks it. */
  exceptions: Noun[];
  /** How many words in the bank come under the rule. */
  total: number;
}

const LEVEL_RANK = { A1: 1, A2: 2, B1: 3 } as const;
const byLevel = (a: Noun, b: Noun) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level];
const MAX_EXAMPLES = 4;

const byRule: ReadonlyMap<string, Noun[]> = (() => {
  const map = new Map<string, Noun[]>();
  for (const n of NOUNS) {
    const rule = ruleOf(n);
    if (rule) map.set(rule.id, [...(map.get(rule.id) ?? []), n]);
  }
  return map;
})();

export const ROWS: readonly GuideRow[] = RULES.map(rule => {
  const all = [...(byRule.get(rule.id) ?? [])].sort(byLevel);
  const exceptions = all.filter(breaksRule);
  let examples: Noun[];
  if (rule.gender === null) {
    const m = all.filter(n => n.gender === 'm');
    const f = all.filter(n => n.gender === 'f');
    examples = [m[0], f[0], m[1], f[1]].filter((n): n is Noun => !!n);
  } else {
    examples = all.filter(n => !breaksRule(n)).slice(0, MAX_EXAMPLES);
  }
  return { rule, examples, exceptions, total: all.length };
});

export const rowOf = (ruleId: string): GuideRow | undefined => ROWS.find(r => r.rule.id === ruleId);

const tricky = (rule: Rule) => rule.strength === 'rough' || rule.strength === 'mixed';

function matchesFilter(row: GuideRow, filter: GuideFilter): boolean {
  const { rule } = row;
  if (filter === 'all') return true;
  if (filter === 'meaning') return rule.kind === 'meaning';
  if (filter === 'tricky') return rule.kind === 'ending' && tricky(rule);
  return rule.kind === 'ending' && !tricky(rule) && rule.gender === filter;
}

/** Typing "-age", "age" or "voyage" finds the rule the ending or the word comes under. */
function matchesQuery(row: GuideRow, query: string): boolean {
  const q = query.trim().toLowerCase().replace(/^-+/, '');
  if (!q) return true;
  const { rule } = row;
  if (rule.label.toLowerCase().includes(q) || rule.endings.some(e => e.includes(q))) return true;
  return [...row.examples, ...row.exceptions].some(n => n.fr.toLowerCase().includes(q));
}

export function guideRows(filter: GuideFilter, query: string): GuideRow[] {
  return ROWS.filter(row => matchesFilter(row, filter) && matchesQuery(row, query));
}
