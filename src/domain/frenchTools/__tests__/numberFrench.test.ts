import { describe, expect, it } from 'vitest';
import { numberToFrenchWords, ordinalToFrenchWords, parseIntegerInput } from '../numberFrench';

describe('numberToFrenchWords', () => {
  it.each([
    [0, 'zéro'],
    [1, 'un'],
    [17, 'dix sept'],
    [21, 'vingt et un'],
    [71, 'soixante et onze'],
    [80, 'quatre vingts'],
    [81, 'quatre vingt un'],
    [100, 'cent'],
    [200, 'deux cents'],
    [1000, 'mille'],
    [1990, 'mille neuf cent quatre vingt dix'],
  ] as const)('%i → %s', (n, phrase) => {
    expect(numberToFrenchWords(n)).toBe(phrase);
  });

  it('returns empty for out-of-range numbers', () => {
    expect(numberToFrenchWords(-1)).toBe('');
    expect(numberToFrenchWords(1_000_000)).toBe('');
  });
});

describe('ordinalToFrenchWords', () => {
  it('forms ordinals', () => {
    expect(ordinalToFrenchWords(1)).toBe('premier');
    expect(ordinalToFrenchWords(1, true)).toBe('première');
    expect(ordinalToFrenchWords(21)).toBe('vingt et unième');
  });
});

describe('parseIntegerInput', () => {
  it('parses plain integers', () => {
    expect(parseIntegerInput('42')).toBe(42);
    expect(parseIntegerInput(' 1 234 ')).toBe(1234);
  });
  it('rejects non-integers', () => {
    expect(parseIntegerInput('')).toBe(null);
    expect(parseIntegerInput('abc')).toBe(null);
    expect(parseIntegerInput('3.14')).toBe(null);
  });
});