import {
  dateDigits, dateFrench, daysInMonth, everydayTimeFrench, groupDigits, officialTimeFrench, phoneDigits, phoneFrench,
  priceDigits, priceFrench, timeDigits, WEEKDAY_YEAR, yearFrench, type Spelling,
} from './format';
import { pick, pickWeighted, randInt, type Rng } from './rng';
import { MAX_NUMBER, toFrench } from './words';

/**
 * One thing to read, hear or write: a number, a year, a price, a date, a clock
 * time or a phone number. Items are *generated* — there is no list to run out
 * of — and each one can be rebuilt from its `key`, which is all "my slips" keeps.
 */

export type Category = 'tens' | 'numbers' | 'prices' | 'dates' | 'times' | 'phones' | 'years';
export type Level = 'A1' | 'A2' | 'B1';

export const CATEGORIES: readonly Category[] = ['tens', 'numbers', 'prices', 'dates', 'times', 'phones', 'years'];
export const LEVELS: readonly Level[] = ['A1', 'A2', 'B1'];

/** What typing the digits has to come to. */
export type Answer =
  | { kind: 'int'; n: number }
  | { kind: 'money'; cents: number }
  | { kind: 'date'; day: number; month: number; year: number | null }
  /** `mod12`: said on the everyday twelve-hour clock, so 5h45 and 17h45 are both right. */
  | { kind: 'time'; h: number; m: number; mod12: boolean }
  | { kind: 'phone'; digits: string };

export interface NumberItem {
  /** The same as `key`: permanent, and enough to rebuild the item. */
  id: string;
  category: Category;
  /** How it is written in digits (what the learner reads, or types). */
  display: string;
  /** How it is said and spelled. */
  french: string;
  /** Other spellings that are also right when writing it out. */
  alts: string[];
  answer: Answer;
  /** A one-line rule that applies to this item, shown with the answer. */
  rule?: string;
}

function make(category: Category, key: string, display: string, spelling: Spelling, answer: Answer): NumberItem {
  return { id: key, category, display, french: spelling.french, alts: spelling.alts, answer, rule: ruleFor(category, answer) };
}

function ruleFor(category: Category, answer: Answer): string | undefined {
  if (answer.kind === 'int') {
    const n = answer.n % 100;
    const tail = answer.n % 1000;
    if (n >= 90) return '90 to 99 are four twenties plus ten to nineteen: quatre-vingt-dix is 80 + 10.';
    if (n === 80) return 'Quatre-vingts takes an s only when nothing follows it.';
    if (n >= 80) return '80 to 89 are four twenties plus a number: quatre-vingt-un has no “et”.';
    if (n === 71) return '71 is the one 70-something with “et”: soixante et onze.';
    if (n >= 70) return '70 to 79 are sixty plus ten to nineteen: soixante-dix is 60 + 10.';
    if (n === 21 || n === 31 || n === 41 || n === 51 || n === 61) return '21, 31, 41, 51, 61 and 71 take “et”: vingt et un.';
    if (tail >= 200 && tail % 100 === 0) return 'Cent takes an s when it is multiplied and nothing follows: deux cents, but deux cent trois.';
    if (category === 'years') return 'A year is said as a number: 2026 is deux mille vingt-six.';
    return undefined;
  }
  if (answer.kind === 'date') return answer.day === 1 ? 'The first of the month is le premier; every other day is a plain number.' : 'French dates put the day first, then the month.';
  if (answer.kind === 'money') return 'The euros come first, then the cents: 3,50 € is trois euros cinquante.';
  if (answer.kind === 'time') {
    return answer.mod12
      ? 'Day to day, minutes past go after the hour; past the half hour French says moins (less) the next hour.'
      : 'On the 24-hour clock the hour and the minutes are just two numbers: 17h45 is dix-sept heures quarante-cinq.';
  }
  return 'Phone numbers are said in pairs: 71 is soixante et onze, not seven-one.';
}

// ── constructors ─────────────────────────────────────────────────────────────

export function numberItem(n: number): NumberItem {
  return make('numbers', `n:${n}`, groupDigits(n), { french: toFrench(n), alts: [] }, { kind: 'int', n });
}

/** A number from 60 to 99 or beyond, kept in its own category so the hard ones can be drilled alone. */
export function tensItem(n: number): NumberItem {
  return make('tens', `h:${n}`, groupDigits(n), { french: toFrench(n), alts: [] }, { kind: 'int', n });
}

export function yearItem(year: number): NumberItem {
  const spelling = yearFrench(year);
  return make('years', `y:${year}`, String(year), spelling, { kind: 'int', n: year });
}

export function priceItem(cents: number): NumberItem {
  return make('prices', `m:${cents}`, priceDigits(cents), priceFrench(cents), { kind: 'money', cents });
}

export interface DateInput {
  day: number;
  month: number;
  year: number | null;
  weekday: boolean;
}

export function dateItem(input: DateInput): NumberItem {
  const { day, month, year, weekday } = input;
  const key = `d:${day}.${month}.${year ?? 0}.${weekday ? 1 : 0}`;
  return make('dates', key, dateDigits(input), dateFrench(input), { kind: 'date', day, month, year });
}

export type TimeStyle = 'official' | 'everyday';

export function timeItem(h: number, m: number, style: TimeStyle): NumberItem {
  const key = `t:${h}.${m}.${style === 'official' ? 'o' : 'e'}`;
  if (style === 'official') {
    return make('times', key, timeDigits(h, m), officialTimeFrench(h, m), { kind: 'time', h, m, mod12: false });
  }
  const spoken = everydayTimeFrench(h, m);
  const official = officialTimeFrench(h, m);
  const alts = [...new Set([...spoken.alts, official.french, ...official.alts])].filter(s => s !== spoken.french);
  return make('times', key, timeDigits(h, m), { french: spoken.french, alts }, { kind: 'time', h, m, mod12: true });
}

export function phoneItem(digits: string): NumberItem {
  return make('phones', `p:${digits}`, phoneDigits(digits), phoneFrench(digits), { kind: 'phone', digits });
}

// ── keys ─────────────────────────────────────────────────────────────────────

const int = (s: string): number | null => (/^\d{1,9}$/.test(s) ? Number(s) : null);

/** Rebuilds an item from its key, or null when the key is not one this version made. */
export function itemFromKey(key: string): NumberItem | null {
  const colon = key.indexOf(':');
  if (colon < 0) return null;
  const kind = key.slice(0, colon);
  const body = key.slice(colon + 1);
  const parts = body.split('.');
  switch (kind) {
    case 'n':
    case 'h': {
      const n = int(body);
      return n !== null && n <= MAX_NUMBER ? (kind === 'n' ? numberItem(n) : tensItem(n)) : null;
    }
    case 'y': {
      const y = int(body);
      return y !== null && y >= 1000 && y <= 2999 ? yearItem(y) : null;
    }
    case 'm': {
      const c = int(body);
      return c !== null && c > 0 && c <= 99_999_999 ? priceItem(c) : null;
    }
    case 'd': {
      if (parts.length !== 4) return null;
      const [day, month, year] = [int(parts[0]), int(parts[1]), int(parts[2])];
      if (day === null || month === null || year === null || month < 1 || month > 12) return null;
      if (day < 1 || day > daysInMonth(month, year || WEEKDAY_YEAR)) return null;
      return dateItem({ day, month, year: year || null, weekday: parts[3] === '1' });
    }
    case 't': {
      if (parts.length !== 3) return null;
      const [h, m] = [int(parts[0]), int(parts[1])];
      if (h === null || m === null || h > 23 || m > 59 || (parts[2] !== 'o' && parts[2] !== 'e')) return null;
      if (parts[2] === 'e' && m % 5 !== 0) return null;
      return timeItem(h, m, parts[2] === 'o' ? 'official' : 'everyday');
    }
    case 'p':
      return /^0[1-9]\d{8}$/.test(body) ? phoneItem(body) : null;
    default:
      return null;
  }
}

// ── the generator ────────────────────────────────────────────────────────────

const range = (rng: Rng, lo: number, hi: number) => randInt(rng, lo, hi);

function genTens(level: Level, rng: Rng): NumberItem {
  if (level === 'A1') return tensItem(range(rng, 60, 79));
  const core = range(rng, 70, 99);
  if (level === 'A2') return tensItem(core);
  const shape = pickWeighted(rng, [['plain', 3], ['hundreds', 3], ['thousands', 2], ['eighties', 2]] as const);
  if (shape === 'plain') return tensItem(core);
  if (shape === 'hundreds') return tensItem(range(rng, 1, 9) * 100 + core);
  if (shape === 'thousands') return tensItem(range(rng, 1, 19) * 1000 + (rng() < 0.5 ? core : range(rng, 1, 9) * 100 + core));
  // 80, 280, 380 … where quatre-vingts keeps its s, and 80 000 where it loses it
  return tensItem(pick(rng, [80, 180, 280, 380, 480, 580, 680, 780, 880, 980, 80_000, 80_080, 2080, 3080]));
}

function genNumbers(level: Level, rng: Rng): NumberItem {
  if (level === 'A1') return numberItem(pickWeighted(rng, [[range(rng, 0, 20), 1], [range(rng, 21, 69), 3]] as const));
  if (level === 'A2') {
    return numberItem(pickWeighted(rng, [[range(rng, 0, 99), 2], [range(rng, 100, 999), 3]] as const));
  }
  return numberItem(
    pickWeighted(rng, [
      [range(rng, 0, 999), 1],
      [range(rng, 1000, 9999), 2],
      [range(rng, 10_000, 999_999), 2],
      [range(rng, 1_000_000, 9_999_999), 1],
    ] as const),
  );
}

function genYears(level: Level, rng: Rng): NumberItem {
  if (level === 'A1') return yearItem(range(rng, 1980, 2029));
  if (level === 'A2') return yearItem(range(rng, 1900, 2029));
  return yearItem(pickWeighted(rng, [[range(rng, 1100, 1899), 1], [range(rng, 1900, 2099), 2]] as const));
}

function genPrices(level: Level, rng: Rng): NumberItem {
  if (level === 'A1') return priceItem(range(rng, 1, 20) * 100 + (rng() < 0.5 ? 0 : 50));
  if (level === 'A2') {
    const cents = pick(rng, [0, 5, 10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 95, 99]);
    if (rng() < 0.15) return priceItem(range(rng, 1, 19) * 5);
    return priceItem(range(rng, 1, 99) * 100 + cents);
  }
  const euros = pickWeighted(rng, [[range(rng, 1, 99), 3], [range(rng, 100, 999), 3], [range(rng, 1000, 2500), 1]] as const);
  const cents = rng() < 0.25 ? 0 : pickWeighted(rng, [[range(rng, 1, 69), 1], [range(rng, 70, 99), 2]] as const);
  return priceItem(euros * 100 + cents);
}

function genDates(level: Level, rng: Rng): NumberItem {
  const month = range(rng, 1, 12);
  const year = level === 'B1' ? range(rng, 1900, 2029) : null;
  const day = range(rng, 1, daysInMonth(month, year ?? 2026));
  const weekday = level === 'A1' ? false : level === 'A2' ? true : rng() < 0.4;
  return dateItem({ day, month, year, weekday });
}

function genTimes(level: Level, rng: Rng): NumberItem {
  if (level === 'A1') return timeItem(range(rng, 1, 12), pick(rng, [0, 0, 15, 30, 45]), 'everyday');
  if (level === 'A2') return timeItem(range(rng, 0, 23), range(rng, 0, 11) * 5, 'everyday');
  return rng() < 0.5
    ? timeItem(range(rng, 0, 23), range(rng, 0, 59), 'official')
    : timeItem(range(rng, 0, 23), range(rng, 0, 11) * 5, 'everyday');
}

function genPhones(level: Level, rng: Rng): NumberItem {
  const first = pick(rng, ['06', '07', '01', '02', '03', '04', '05', '09']);
  const pair = (): string => {
    const hard = level === 'A1' ? 0 : level === 'A2' ? 0.4 : 0.7;
    const n = rng() < hard ? range(rng, 70, 99) : range(rng, 0, 69);
    return String(n).padStart(2, '0');
  };
  return phoneItem(`${first}${pair()}${pair()}${pair()}${pair()}`);
}

const MIX: readonly Category[] = ['tens', 'numbers', 'prices', 'dates', 'times', 'phones', 'years'];

export function generateOne(category: Category | 'mix', level: Level, rng: Rng): NumberItem {
  const which = category === 'mix' ? pick(rng, MIX) : category;
  switch (which) {
    case 'tens': return genTens(level, rng);
    case 'numbers': return genNumbers(level, rng);
    case 'prices': return genPrices(level, rng);
    case 'dates': return genDates(level, rng);
    case 'times': return genTimes(level, rng);
    case 'phones': return genPhones(level, rng);
    case 'years': return genYears(level, rng);
  }
}

/** A fresh item that is not in `avoid` (the last few asked). Gives up after a dozen tries rather than loop. */
export function generateItem(category: Category | 'mix', level: Level, rng: Rng, avoid: ReadonlySet<string> = new Set()): NumberItem {
  let item = generateOne(category, level, rng);
  for (let i = 0; i < 12 && avoid.has(item.id); i++) item = generateOne(category, level, rng);
  return item;
}
