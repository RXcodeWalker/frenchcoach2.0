import { describe, expect, it } from 'vitest';
import { formatClock, starsFromAccuracy, starsFromCount, streakBonus } from '../scoring';

describe('scoring helpers', () => {
  it('the streak bonus grows by two to a cap of ten', () => {
    expect([0, 1, 2, 5, 9].map(streakBonus)).toEqual([0, 2, 4, 10, 10]);
    expect(streakBonus(-3)).toBe(0);
  });

  it('stars from accuracy', () => {
    expect(starsFromAccuracy(1, 10)).toBe(3);
    expect(starsFromAccuracy(0.8, 10)).toBe(2);
    expect(starsFromAccuracy(0.5, 10)).toBe(1);
    expect(starsFromAccuracy(0.4, 10)).toBe(0);
    expect(starsFromAccuracy(1, 0)).toBe(0);
  });

  it('stars from a count', () => {
    expect([0, 7, 8, 14, 20, 40].map(n => starsFromCount(n, [8, 14, 20]))).toEqual([0, 0, 1, 2, 3, 3]);
  });

  it('formats the clock', () => {
    expect(formatClock(60_000)).toBe('1:00');
    expect(formatClock(59_001)).toBe('1:00');
    expect(formatClock(9_400)).toBe('0:10');
    expect(formatClock(-5)).toBe('0:00');
  });
});
