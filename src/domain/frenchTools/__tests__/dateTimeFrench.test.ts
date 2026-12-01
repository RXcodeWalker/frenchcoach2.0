import { describe, expect, it } from 'vitest';
import { dateToFrenchPhrase, timeToFrenchPhrase } from '../dateTimeFrench';

describe('dateToFrenchPhrase', () => {
  it('speaks a full date', () => {
    expect(dateToFrenchPhrase(1, 1, 2026)).toBe('le premier janvier deux mille vingt six');
    expect(dateToFrenchPhrase(21, 12, 1999)).toBe('le vingt et un décembre mille neuf cent quatre vingt dix neuf');
  });

  it('rejects invalid parts', () => {
    expect(dateToFrenchPhrase(0, 1, 2020)).toBe('');
    expect(dateToFrenchPhrase(15, 13, 2020)).toBe('');
  });
});

describe('timeToFrenchPhrase', () => {
  it('speaks 24-hour times', () => {
    expect(timeToFrenchPhrase(14, 30)).toBe('quatorze heures trente');
    expect(timeToFrenchPhrase(8, 0)).toBe('huit heures');
    expect(timeToFrenchPhrase(1, 0)).toBe('une heure');
  });
});