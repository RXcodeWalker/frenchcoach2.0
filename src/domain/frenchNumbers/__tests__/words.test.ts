import { describe, expect, it } from 'vitest';
import { fromFrench, toFrench } from '../words';
import { seededRandom } from '../rng';

/**
 * Hand-written rows: every one of these is spelled out here from the grammar
 * (never pasted from what `toFrench` printed), so the engine is checked
 * against something it did not produce.
 */
const GOLDEN: Array<[number, string]> = [
  [0, 'zéro'], [1, 'un'], [11, 'onze'], [16, 'seize'], [17, 'dix-sept'], [19, 'dix-neuf'],
  [20, 'vingt'], [21, 'vingt et un'], [22, 'vingt-deux'], [31, 'trente et un'], [45, 'quarante-cinq'],
  [60, 'soixante'], [61, 'soixante et un'], [69, 'soixante-neuf'],
  [70, 'soixante-dix'], [71, 'soixante et onze'], [72, 'soixante-douze'], [75, 'soixante-quinze'],
  [76, 'soixante-seize'], [77, 'soixante-dix-sept'], [79, 'soixante-dix-neuf'],
  [80, 'quatre-vingts'], [81, 'quatre-vingt-un'], [82, 'quatre-vingt-deux'], [85, 'quatre-vingt-cinq'], [89, 'quatre-vingt-neuf'],
  [90, 'quatre-vingt-dix'], [91, 'quatre-vingt-onze'], [92, 'quatre-vingt-douze'], [96, 'quatre-vingt-seize'],
  [97, 'quatre-vingt-dix-sept'], [99, 'quatre-vingt-dix-neuf'],
  [100, 'cent'], [101, 'cent un'], [110, 'cent dix'], [171, 'cent soixante et onze'], [180, 'cent quatre-vingts'],
  [199, 'cent quatre-vingt-dix-neuf'],
  [200, 'deux cents'], [201, 'deux cent un'], [280, 'deux cent quatre-vingts'], [300, 'trois cents'],
  [999, 'neuf cent quatre-vingt-dix-neuf'],
  [1000, 'mille'], [1001, 'mille un'], [1100, 'mille cent'], [1200, 'mille deux cents'],
  [1999, 'mille neuf cent quatre-vingt-dix-neuf'], [2000, 'deux mille'], [2026, 'deux mille vingt-six'],
  [2080, 'deux mille quatre-vingts'], [2100, 'deux mille cent'],
  [21_000, 'vingt et un mille'], [80_000, 'quatre-vingt mille'], [80_080, 'quatre-vingt mille quatre-vingts'],
  [81_000, 'quatre-vingt-un mille'], [100_000, 'cent mille'], [200_000, 'deux cent mille'], [200_001, 'deux cent mille un'],
  [999_999, 'neuf cent quatre-vingt-dix-neuf mille neuf cent quatre-vingt-dix-neuf'],
  [1_000_000, 'un million'], [1_000_001, 'un million un'], [2_000_000, 'deux millions'],
  [80_000_000, 'quatre-vingts millions'], [200_000_000, 'deux cents millions'],
];

describe('toFrench', () => {
  it.each(GOLDEN)('%i is %s', (n, words) => {
    expect(toFrench(n)).toBe(words);
  });

  it('uses the feminine un where heures and minutes need it', () => {
    expect(toFrench(1, { feminine: true })).toBe('une');
    expect(toFrench(21, { feminine: true })).toBe('vingt et une');
    expect(toFrench(31, { feminine: true })).toBe('trente et une');
    expect(toFrench(81, { feminine: true })).toBe('quatre-vingt-une');
    expect(toFrench(1001, { feminine: true })).toBe('mille une');
    expect(toFrench(1_000_001, { feminine: true })).toBe('un million une');
  });

  it('refuses what it cannot spell', () => {
    for (const bad of [-1, 1.5, 1_000_000_000, Number.NaN]) expect(() => toFrench(bad)).toThrow(RangeError);
  });
});

describe('fromFrench', () => {
  it('reads every spelling a learner is likely to type', () => {
    const cases: Array<[string, number]> = [
      ['quatre vingt dix sept', 97], ['Quatre-Vingt-Dix-Sept', 97], ['quatre-vingts', 80], ['quatre vingts', 80],
      ['septante-cinq', 75], ['nonante-neuf', 99], ['huitante', 80], ['octante-deux', 82],
      ['dix-neuf cent quatre-vingt-dix-huit', 1998], ['mil neuf cent', 1900], ['quinze cent', 1500],
      ['vingt-et-un', 21], ['soixante-et-onze', 71], ['zero', 0], ['deux cents', 200],
      ['un million deux cent mille', 1_200_000], ['deux millions trois cent mille un', 2_300_001],
    ];
    for (const [words, n] of cases) expect(fromFrench(words), words).toBe(n);
  });

  it('says null for what is not a number', () => {
    for (const bad of ['', '   ', 'bonjour', 'cent cent', 'mille mille', 'vingt cent', 'trois euros', 'mille million']) {
      expect(fromFrench(bad), bad).toBeNull();
    }
  });
});

describe('round trip', () => {
  it('reads back every number from 0 to 30 000 as itself', () => {
    for (let n = 0; n <= 30_000; n++) {
      const words = toFrench(n);
      if (fromFrench(words) !== n) throw new Error(`${n} → ${words} → ${fromFrench(words)}`);
    }
  });

  it('reads back 20 000 numbers across the whole range, and their feminine forms', () => {
    const rng = seededRandom(20261201);
    for (let i = 0; i < 20_000; i++) {
      const n = Math.floor(rng() * 1_000_000_000);
      for (const feminine of [false, true]) {
        const words = toFrench(n, { feminine });
        if (fromFrench(words) !== n) throw new Error(`${n} → ${words} → ${fromFrench(words)}`);
      }
    }
  });
});

describe('grammar invariants over 0 to 999 999', () => {
  it('holds the rules French has about et, s and hyphens', () => {
    for (let n = 0; n < 1_000_000; n += 1) {
      const w = toFrench(n);
      // "et" only before un/onze, only after 20–60 or 70 (soixante et onze), never after quatre-vingt, cent or mille
      if (/\bet\b/.test(w) && !/(?:vingt|trente|quarante|cinquante|soixante) et (?:un|onze)\b/.test(w)) throw new Error(`${n}: ${w}`);
      if (/quatre-vingt(?:s)? et|cent et|mille et/.test(w)) throw new Error(`${n}: ${w}`);
      // quatre-vingts and cents keep their s only at the very end
      if (/quatre-vingts (?!millions\b)\S/.test(w)) throw new Error(`${n}: ${w}`);
      if (/\bcents (?!millions\b)\S/.test(w)) throw new Error(`${n}: ${w}`);
      if (/\bmilles\b/.test(w) || w.startsWith('un mille')) throw new Error(`${n}: ${w}`);
    }
  });
});
