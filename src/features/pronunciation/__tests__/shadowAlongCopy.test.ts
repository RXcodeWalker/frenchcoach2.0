import { describe, expect, it } from 'vitest';
import * as copy from '../shadowAlongCopy';

const strings = (): string[] => {
  const out: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === 'string') out.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(copy);
  return out;
};

describe('Shadow-along wording (owner D1, ADR 0010)', () => {
  it('never delivers a verdict, a mark or a number', () => {
    for (const s of strings()) {
      expect(s, s).not.toMatch(/\b(wrong|incorrect|error|mistake|fail|score|marks?|grade|band|correct)\b/i);
      expect(s, s).not.toMatch(/\d/);
    }
  });
  it('says a word that is not lit "wasn’t heard this time", not a fault', () => {
    expect(copy.PHASE_LINE.after).toMatch(/weren’t heard this time/);
  });
  it('every highlight has a legend entry', () => {
    expect(copy.LEGEND.map((l) => l.key)).toEqual(['now', 'pace', 'caught']);
  });
});
