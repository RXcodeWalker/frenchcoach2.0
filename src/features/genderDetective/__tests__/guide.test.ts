import { describe, expect, it } from 'vitest';
import { RULES } from '../../../data/genderDetective';
import { breaksRule } from '../../../domain/gender/rules';
import { ROWS, guideRows, rowOf } from '../guide';

describe('the field guide', () => {
  it('has a row for every rule, with examples that really follow it', () => {
    expect(ROWS).toHaveLength(RULES.length);
    for (const row of ROWS) {
      expect(row.examples.length, row.rule.id).toBeGreaterThanOrEqual(2);
      if (row.rule.gender !== null) for (const n of row.examples) expect(breaksRule(n), `${row.rule.id}: ${n.fr}`).toBe(false);
      for (const n of row.exceptions) expect(breaksRule(n)).toBe(true);
    }
  });

  it('lists the known exceptions under their rule', () => {
    expect(rowOf('ain')?.exceptions.map(n => n.fr)).toContain('main');
    expect(rowOf('country-e')?.exceptions.map(n => n.fr)).toContain('Mexique');
    expect(rowOf('eur')?.exceptions).toEqual([]);
  });

  it('filters by gender, tricky and meaning, and every rule is under at least one', () => {
    const covered = new Set<string>();
    for (const f of ['m', 'f', 'tricky', 'meaning'] as const) for (const r of guideRows(f, '')) covered.add(r.rule.id);
    expect(covered.size).toBe(RULES.length);
    expect(guideRows('m', '').every(r => r.rule.gender === 'm')).toBe(true);
    expect(guideRows('tricky', '').map(r => r.rule.id)).toContain('eur');
    expect(guideRows('meaning', '').every(r => r.rule.kind === 'meaning')).toBe(true);
  });

  it('finds a rule by its ending, with or without the dash, or by a word', () => {
    expect(guideRows('all', '-age').map(r => r.rule.id)).toContain('age');
    expect(guideRows('all', 'age').map(r => r.rule.id)).toContain('age');
    expect(guideRows('all', 'voyage').map(r => r.rule.id)).toContain('age');
    expect(guideRows('all', 'zzzz')).toEqual([]);
    expect(guideRows('all', '  ')).toHaveLength(RULES.length);
  });
});
