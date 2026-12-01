import { describe, expect, it } from 'vitest';
import {
  CATEGORIES, LEVELS, dateItem, generateItem, itemFromKey, numberItem, phoneItem, priceItem, tensItem, timeItem, yearItem,
  type Category, type Level,
} from '../items';
import { judgeDigits, judgeWords } from '../judge';
import { seededRandom } from '../rng';
import { fromFrench } from '../words';

const SAMPLES = 400;

function sample(category: Category | 'mix', level: Level, seed: number) {
  const rng = seededRandom(seed);
  return Array.from({ length: SAMPLES }, () => generateItem(category, level, rng));
}

describe('the generator never runs out and is repeatable', () => {
  it('gives the same items for the same seed, and different ones for another', () => {
    const a = sample('mix', 'A2', 7).map(i => i.id);
    expect(sample('mix', 'A2', 7).map(i => i.id)).toEqual(a);
    expect(sample('mix', 'A2', 8).map(i => i.id)).not.toEqual(a);
  });

  it.each(CATEGORIES.flatMap(c => LEVELS.map(l => [c, l] as const)))('%s at %s makes many different items', (category, level) => {
    const distinct = new Set(sample(category, level, 11).map(i => i.id));
    // the narrowest pool is the warm-up 60s and 70s: twenty numbers
    expect(distinct.size).toBeGreaterThanOrEqual(20);
  });

  it('is practically endless at the stretch level', () => {
    for (const category of ['numbers', 'prices', 'phones', 'tens'] as const) {
      expect(new Set(sample(category, 'B1', 12).map(i => i.id)).size, category).toBeGreaterThan(category === 'tens' ? 150 : 350);
    }
  });

  it('steers away from what was just asked', () => {
    const rng = seededRandom(3);
    const seen = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const item = generateItem('tens', 'A1', rng, seen);
      expect(seen.has(item.id) && seen.size < 15).toBe(false);
      seen.add(item.id);
      if (seen.size > 15) seen.clear();
    }
  });
});

describe('every generated item is consistent', () => {
  it.each(CATEGORIES.flatMap(c => LEVELS.map(l => [c, l] as const)))('%s at %s: rebuilds from its key and marks its own answer right', (category, level) => {
    for (const item of sample(category, level, 99)) {
      expect(item.id, 'key').toBeTruthy();
      expect(itemFromKey(item.id), item.id).toEqual(item);
      expect(item.display, item.id).not.toBe('');
      expect(judgeDigits(item, item.display).grade, `${item.id} digits "${item.display}"`).toBe('perfect');
      expect(judgeWords(item, item.french).grade, `${item.id} words "${item.french}"`).toBe('perfect');
      for (const alt of item.alts) expect(judgeWords(item, alt).grade, `${item.id} alt "${alt}"`).toBe('perfect');
      if (item.answer.kind === 'int') expect(fromFrench(item.french), item.french).toBe(item.answer.n);
    }
  });
});

describe('what each level asks for', () => {
  it('keeps 70–99 for the exam level and adds the traps at the stretch level', () => {
    for (const i of sample('tens', 'A1', 1)) expect(i.answer.kind === 'int' && i.answer.n >= 60 && i.answer.n <= 79).toBe(true);
    for (const i of sample('tens', 'A2', 1)) expect(i.answer.kind === 'int' && i.answer.n >= 70 && i.answer.n <= 99).toBe(true);
    const stretch = sample('tens', 'B1', 1);
    expect(stretch.every(i => i.answer.kind === 'int' && (i.answer.n % 100 >= 70 || i.answer.n === 80_000))).toBe(true);
    expect(stretch.some(i => i.answer.kind === 'int' && i.answer.n > 999)).toBe(true);
    expect(stretch.some(i => i.french.endsWith('quatre-vingts'))).toBe(true);
  });

  it('keeps the warm-up numbers small and the stretch ones big', () => {
    expect(sample('numbers', 'A1', 2).every(i => i.answer.kind === 'int' && i.answer.n <= 69)).toBe(true);
    expect(sample('numbers', 'A2', 2).every(i => i.answer.kind === 'int' && i.answer.n <= 999)).toBe(true);
    expect(sample('numbers', 'B1', 2).some(i => i.answer.kind === 'int' && i.answer.n >= 1_000_000)).toBe(true);
  });

  it('puts weekdays and years on dates as the level rises', () => {
    expect(sample('dates', 'A1', 4).every(i => !/lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche/.test(i.french) && i.answer.kind === 'date' && i.answer.year === null)).toBe(true);
    expect(sample('dates', 'A2', 4).every(i => /lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche/.test(i.french))).toBe(true);
    expect(sample('dates', 'B1', 4).every(i => i.answer.kind === 'date' && i.answer.year !== null)).toBe(true);
  });

  it('only makes real calendar days', () => {
    for (const i of sample('dates', 'B1', 5).concat(sample('dates', 'A1', 5))) {
      if (i.answer.kind !== 'date') throw new Error('not a date');
      const { day, month, year } = i.answer;
      const probe = new Date(Date.UTC(year ?? 2026, month - 1, day));
      expect(probe.getUTCDate()).toBe(day);
      expect(probe.getUTCMonth()).toBe(month - 1);
    }
  });

  it('keeps phone pairs easy at the warm-up and hard at the stretch', () => {
    const hard = (digits: string) => (digits.slice(2).match(/\d{2}/g) ?? []).filter(p => Number(p) >= 70).length;
    expect(sample('phones', 'A1', 6).every(i => i.answer.kind === 'phone' && hard(i.answer.digits) === 0)).toBe(true);
    const b1 = sample('phones', 'B1', 6).map(i => (i.answer.kind === 'phone' ? hard(i.answer.digits) : 0));
    expect(b1.reduce((a, b) => a + b, 0) / b1.length).toBeGreaterThan(2);
  });

  it('keeps A1 times to quarters and halves, A2 to five-minute steps', () => {
    for (const i of sample('times', 'A1', 8)) expect(i.answer.kind === 'time' && [0, 15, 30, 45].includes(i.answer.m)).toBe(true);
    for (const i of sample('times', 'A2', 8)) expect(i.answer.kind === 'time' && i.answer.m % 5 === 0).toBe(true);
    expect(sample('times', 'B1', 8).some(i => i.answer.kind === 'time' && i.answer.m % 5 !== 0)).toBe(true);
  });
});

describe('keys', () => {
  it('rebuild the items they came from', () => {
    const items = [
      numberItem(0), numberItem(999_999_999), tensItem(77), yearItem(1998), priceItem(350), priceItem(80),
      dateItem({ day: 1, month: 5, year: null, weekday: true }), dateItem({ day: 29, month: 2, year: 2000, weekday: false }),
      timeItem(17, 45, 'official'), timeItem(17, 45, 'everyday'), phoneItem('0671829477'),
    ];
    for (const item of items) expect(itemFromKey(item.id), item.id).toEqual(item);
  });

  it('refuse anything that is not a key', () => {
    for (const bad of ['', 'x', 'n:', 'n:abc', 'n:1000000000', 'y:5', 'm:0', 'd:31.2.0.0', 'd:1.13.0.0', 'd:1.1.0', 't:25.0.o', 't:3.7.e', 't:3.0.x', 'p:123', 'p:0612', 'q:5']) {
      expect(itemFromKey(bad), bad).toBeNull();
    }
  });
});

describe('rules shown with an item', () => {
  it('names the rule that applies to 70, 80 and 90', () => {
    expect(tensItem(77).rule).toMatch(/60 \+ 10/);
    expect(tensItem(80).rule).toMatch(/s only when nothing follows/);
    expect(tensItem(95).rule).toMatch(/80 \+ 10/);
    expect(numberItem(81).rule).toMatch(/no “et”/);
    expect(tensItem(71).rule).toMatch(/soixante et onze/);
    expect(dateItem({ day: 1, month: 5, year: null, weekday: false }).rule).toMatch(/premier/);
  });
});
