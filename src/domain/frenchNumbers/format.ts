import { toFrench } from './words';

/**
 * The French for the things that make numbers hard: dates, years, prices,
 * clock times and phone numbers. Each returns the usual spelling plus the
 * other spellings that are also right, so a learner who writes "dix-neuf cent
 * quatre-vingt-dix" or "midi et demi" is not marked down for it.
 */

export interface Spelling {
  french: string;
  alts: string[];
}

export const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
] as const;

/** Index 0 is Sunday, as Date.getUTCDay() counts. */
export const WEEKDAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'] as const;

/** Weekdays on a fixed year, so "mardi 14 juillet" is always the same day however the item is made. */
export const WEEKDAY_YEAR = 2026;

const pad2 = (n: number) => String(n).padStart(2, '0');

export function daysInMonth(month: number, year: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function weekdayOf(day: number, month: number, year: number): number {
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** 1 250 with a narrow no-break space, the French way. */
export function groupDigits(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
}

const unique = (items: string[]) => [...new Set(items)];

// ── years ────────────────────────────────────────────────────────────────────

/** 1998 is "mille neuf cent quatre-vingt-dix-huit", and also "dix-neuf cent quatre-vingt-dix-huit". */
export function yearFrench(year: number): Spelling {
  const french = toFrench(year);
  const alts: string[] = [];
  const hundreds = Math.floor(year / 100);
  if (year >= 1100 && year < 2000 && hundreds >= 11) {
    const rest = year % 100;
    alts.push(`${toFrench(hundreds)} cent${rest ? ` ${toFrench(rest)}` : ''}`);
  }
  return { french, alts };
}

// ── dates ────────────────────────────────────────────────────────────────────

export interface DateParts {
  day: number;
  month: number;
  year: number | null;
  /** Say the weekday too (on WEEKDAY_YEAR when there is no year). */
  weekday: boolean;
}

export function dayWord(day: number): string {
  return day === 1 ? 'premier' : toFrench(day);
}

export function dateFrench({ day, month, year, weekday }: DateParts): Spelling {
  const name = weekday ? WEEKDAYS[weekdayOf(day, month, year ?? WEEKDAY_YEAR)] : null;
  const yearForms = year === null ? [''] : [yearFrench(year).french, ...yearFrench(year).alts].map(y => ` ${y}`);
  const core = `${dayWord(day)} ${MONTHS[month - 1]}`;
  const build = (lead: boolean, y: string) => `${lead ? 'le ' : ''}${name ? `${name} ` : ''}${core}${y}`;
  const french = build(true, yearForms[0]);
  const alts = unique(
    [true, false].flatMap(lead => yearForms.map(y => build(lead, y))).filter(s => s !== french),
  );
  return { french, alts };
}

/** The date in digits, day first: 14/07/1998. */
export function dateDigits({ day, month, year, weekday }: DateParts): string {
  const name = weekday ? `${WEEKDAYS[weekdayOf(day, month, year ?? WEEKDAY_YEAR)]} ` : '';
  return `${name}${pad2(day)}/${pad2(month)}${year === null ? '' : `/${year}`}`;
}

// ── prices ───────────────────────────────────────────────────────────────────

/** 3,50 € is "trois euros cinquante"; 0,80 € is "quatre-vingts centimes". */
export function priceFrench(cents: number): Spelling {
  const euros = Math.floor(cents / 100);
  const rest = cents % 100;
  const euroPart = euros === 0 ? '' : `${toFrench(euros)} euro${euros > 1 ? 's' : ''}`;
  const centWord = `centime${rest > 1 ? 's' : ''}`;
  if (euros === 0) {
    const french = `${toFrench(rest)} ${centWord}`;
    return { french, alts: [] };
  }
  if (rest === 0) return { french: euroPart, alts: [] };
  return {
    french: `${euroPart} ${toFrench(rest)}`,
    alts: [`${euroPart} ${toFrench(rest)} ${centWord}`, `${euroPart} et ${toFrench(rest)} ${centWord}`],
  };
}

export function priceDigits(cents: number): string {
  const euros = Math.floor(cents / 100);
  const rest = cents % 100;
  return rest === 0 ? `${groupDigits(euros)} €` : `${groupDigits(euros)},${pad2(rest)} €`;
}

// ── clock times ──────────────────────────────────────────────────────────────

function official24(h: number): string {
  return `${toFrench(h, { feminine: true })} heure${h > 1 ? 's' : ''}`;
}

/** midi, minuit, or "trois heures" on the twelve-hour clock. */
function everydayHour(h24: number): string {
  const h = ((h24 % 24) + 24) % 24;
  if (h === 0) return 'minuit';
  if (h === 12) return 'midi';
  const h12 = h % 12;
  return `${toFrench(h12, { feminine: true })} heure${h12 > 1 ? 's' : ''}`;
}

/** The clock time as it is said on the 24-hour clock: "dix-sept heures quarante-cinq". */
export function officialTimeFrench(h: number, m: number): Spelling {
  if (m === 0 && h === 0) return { french: 'minuit', alts: [] };
  if (m === 0 && h === 12) return { french: 'midi', alts: [] };
  const hour = official24(h);
  if (m === 0) return { french: hour, alts: [] };
  const minutes = toFrench(m, { feminine: true });
  const alts: string[] = [];
  if (m < 10) alts.push(`${hour} zéro ${minutes}`);
  if (m === 15) alts.push(`${hour} et quart`);
  if (m === 30) alts.push(`${hour} et demie`);
  if (m === 45) alts.push(`${official24((h + 1) % 24)} moins le quart`);
  if (h === 0 || h === 12) alts.push(everydayTimeFrench(h, m).french, ...everydayTimeFrench(h, m).alts);
  return { french: `${hour} ${minutes}`, alts: unique(alts) };
}

/**
 * The clock time as it is said day to day, on the twelve-hour clock, in five-
 * minute steps: "six heures moins le quart", "midi et demi", "trois heures vingt".
 */
export function everydayTimeFrench(h24: number, m: number): Spelling {
  const h = ((h24 % 24) + 24) % 24;
  const hour = everydayHour(h);
  const noon = h === 0 || h === 12;
  const next = everydayHour(h + 1);
  const minutes = (n: number) => toFrench(n, { feminine: true });
  if (m === 0) return { french: hour, alts: noon ? [] : [`${hour} pile`] };
  if (m === 15) return { french: `${hour} et quart`, alts: [`${hour} quinze`] };
  if (m === 30) {
    return noon
      ? { french: `${hour} et demi`, alts: [`${hour} et demie`, `${hour} trente`] }
      : { french: `${hour} et demie`, alts: [`${hour} trente`] };
  }
  if (m === 45) return { french: `${next} moins le quart`, alts: [`${hour} quarante-cinq`] };
  if (m < 30) return { french: `${hour} ${minutes(m)}`, alts: [] };
  return { french: `${next} moins ${minutes(60 - m)}`, alts: [`${hour} ${minutes(m)}`] };
}

/** 17h45, with the minutes always shown. */
export function timeDigits(h: number, m: number): string {
  return `${h}h${pad2(m)}`;
}

// ── phone numbers ────────────────────────────────────────────────────────────

/** Ten digits read in pairs: 06 71 82 94 77 is "zéro six, soixante et onze, quatre-vingt-deux…". */
export function phoneFrench(digits: string): Spelling {
  const pairs = digits.match(/\d{2}/g) ?? [];
  const words = pairs.map(pair => {
    const n = Number(pair);
    return n < 10 ? `zéro ${toFrench(n)}` : toFrench(n);
  });
  return { french: words.join(' '), alts: [] };
}

export function phoneDigits(digits: string): string {
  return (digits.match(/\d{2}/g) ?? []).join(' ');
}
