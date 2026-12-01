import { describe, expect, it } from 'vitest';
import { liaisonForPublic } from '../liaisonForSentence';
import { liaisonSpans } from '../../pronunciation/lab/liaison';

describe('liaisonForPublic', () => {
  it('wraps liaisonSpans with rule summaries', () => {
    const sentence = 'Les amis arrivent.';
    const rows = liaisonForPublic(sentence);
    const spans = liaisonSpans(sentence);
    expect(rows).toHaveLength(spans.length);
    expect(rows[0]?.kind).toBe('compulsory');
    expect(rows[0]?.pair).toBe('les amis');
    expect(rows[0]?.consonant).toBe('z');
  });

  it('marks forbidden liaison after et', () => {
    const rows = liaisonForPublic('Un garçon et une fille.');
    const forbidden = rows.filter((r) => r.kind === 'forbidden' && r.ruleId === 'F1');
    expect(forbidden.length).toBe(1);
  });

  it('stays silent on optional cases (no span)', () => {
    expect(liaisonForPublic('Quand il arrive.').map((r) => r.pair)).not.toContain('quand il');
  });
});