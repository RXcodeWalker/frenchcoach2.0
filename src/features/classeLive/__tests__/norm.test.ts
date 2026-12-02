import { describe, expect, it } from 'vitest';
import { liveNorm, sayMatches } from '../norm';

// The same vectors as the backend's supabase/tests/plain_pg/classe_live_test.sql, Part 1: the
// server marks, this port only previews — they must agree.
describe('liveNorm (port of _live_norm)', () => {
  it.each([
    ['Je vais à la gare.', 'je vais a la gare'],
    ['J’ai une sœur !', 'j ai une soeur'],
    ['  ÉCOLE   Supérieure ', 'ecole superieure'],
    ['Euh… je mange du pain', 'je mange du pain'],
    ['arc-en-ciel', 'arc en ciel'],
    ['Benoît', 'benoit'],
    ['?!', ''],
    ['Ça coûte 15 €', 'ca coute 15'],
  ])('%s → %s', (input, expected) => {
    expect(liveNorm(input)).toBe(expected);
  });
});

describe('sayMatches (port of _live_say_correct)', () => {
  it('accepts when any alternative matches', () => {
    expect(sayMatches(['La maison est grande.'], ['la maison est grand', 'la maison est grande'])).toBe(true);
  });
  it('has no typo tolerance: grand is not grande', () => {
    expect(sayMatches(['La maison est grande.'], ['la maison est grand'])).toBe(false);
  });
  it('does not accept an answer that merely contains the right one', () => {
    expect(sayMatches(['Il est heureux.'], ['il est heureux heureuse'])).toBe(false);
  });
  it('ignores a filler around the answer', () => {
    expect(sayMatches(["J'ai une soeur"], ['euh j’ai une sœur'])).toBe(true);
  });
});
