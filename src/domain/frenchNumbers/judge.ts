import { MONTHS, WEEKDAYS, groupDigits } from './format';
import type { Answer, NumberItem } from './items';
import { fromFrench, REGIONAL_WORDS, toFrench, tokens } from './words';

/**
 * Marking for Number Blitz. Two pure functions: `judgeDigits` (what was typed
 * after reading or hearing it) and `judgeWords` (what was written out in
 * French). Both give a grade and plain-English notes; neither calls anything.
 *
 * The rules a learner trips on are named, not just marked wrong: a missing
 * "et", the s of quatre-vingts, a missing accent, a Belgian or Swiss word. A
 * one-letter slip that is *another real number word* (six for dix) is wrong,
 * never "nearly" — that is a different number.
 */

export type Grade = 'perfect' | 'almost' | 'wrong';

export interface Verdict {
  grade: Grade;
  /** Sentences for the learner: what to fix. */
  notes: string[];
  /** 1, ½ or 0: what the answer is worth. */
  credit: 1 | 0.5 | 0;
}

const perfect = (): Verdict => ({ grade: 'perfect', notes: [], credit: 1 });
const almost = (notes: string[]): Verdict => ({ grade: 'almost', notes, credit: 0.5 });
const wrong = (notes: string[] = []): Verdict => ({ grade: 'wrong', notes, credit: 0 });

// ── digits ───────────────────────────────────────────────────────────────────

const SPACES = /[\s\u00a0\u202f]+/g;

function parseInteger(typed: string): number | null {
  let s = typed.replace(SPACES, '');
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return /^\d{1,9}$/.test(s) ? Number(s) : null;
}

function parseMoney(typed: string): number | null {
  let s = typed.toLowerCase().replace(/euros?/g, '€').replace(SPACES, '');
  if (/^\d{1,3}(\.\d{3})+,/.test(s)) s = s.replace(/\./g, '');
  let m = s.match(/^(\d+)centimes?$/);
  if (m) return Number(m[1]);
  m = s.match(/^(\d+)[,.](\d{1,2})€?$/);
  if (m) return Number(m[1]) * 100 + Number(m[2].padEnd(2, '0'));
  m = s.match(/^(\d+)€(\d{1,2})?$/) ?? s.match(/^(\d+)$/);
  if (m) return Number(m[1]) * 100 + (m[2] ? Number(m[2].padEnd(2, '0')) : 0);
  return null;
}

function monthNumber(word: string): number | null {
  const stripped = (w: string) => w.normalize('NFD').replace(/\p{M}/gu, '');
  const i = MONTHS.findIndex(name => stripped(name) === stripped(word));
  return i >= 0 ? i + 1 : null;
}

function parseDate(typed: string): { day: number; month: number; year: number | null } | null {
  let s = typed.toLowerCase().replace(/\b1er\b/, '1');
  for (const name of WEEKDAYS) s = s.replace(name, ' ');
  s = s.replace(/\ble\b/, ' ').trim();
  let m = s.match(/^(\d{1,2})\s*[/.\-\s]\s*(\d{1,2})(?:\s*[/.\-\s]\s*(\d{4}))?$/);
  if (m) return { day: Number(m[1]), month: Number(m[2]), year: m[3] ? Number(m[3]) : null };
  m = s.match(/^(\d{1,2})\s+([a-zàâéèêëîïôûùç]+)(?:\s+(\d{4}))?$/);
  if (m) {
    const month = monthNumber(m[2]);
    return month ? { day: Number(m[1]), month, year: m[3] ? Number(m[3]) : null } : null;
  }
  return null;
}

function parseTime(typed: string): { h: number; m: number } | null {
  const s = typed.toLowerCase().replace(SPACES, '');
  const m = s.match(/^(\d{1,2})(?:h|:|\.)(\d{1,2})?$/);
  if (!m) return null;
  const h = Number(m[1]);
  const minutes = m[2] ? Number(m[2]) : 0;
  return h <= 24 && minutes <= 59 ? { h: h === 24 ? 0 : h, m: minutes } : null;
}

const HOW_TO_WRITE: Record<Answer['kind'], string> = {
  int: 'Write it in digits, like 87 or 1 250.',
  money: 'Write the price in digits, like 3,50 or 12 €.',
  date: 'Write the date with the day first, like 14/07 or 3/5/1998.',
  time: 'Write the time like 17h45 or 5:45.',
  phone: 'Write all ten digits, like 06 71 82 94 77.',
};

/** Names the usual slip when two numbers are confused, or null. `expected` and `typed` are whole numbers. */
export function numberSlip(expected: number, typed: number): string | null {
  if (expected === typed) return null;
  const e = expected % 100;
  const t = typed % 100;
  const sameHundreds = Math.floor(expected / 100) === Math.floor(typed / 100);
  if (sameHundreds && e >= 70 && e <= 79 && t === e - 10) {
    return `${toFrench(e)} starts with soixante-dix, which is 60 + 10: so it is ${e}, not ${typed}.`;
  }
  if (sameHundreds && e >= 90 && e <= 99 && t === e - 10) {
    return `${toFrench(e)} starts with quatre-vingt-dix, which is 80 + 10: so it is ${e}, not ${typed}.`;
  }
  if (sameHundreds && e >= 70 && e <= 99 && t >= 60 && t < e && t % 10 === e % 10) {
    return `${toFrench(e)}: remember 70 is 60 + 10 and 90 is 80 + 10.`;
  }
  const pairs: Array<[number, number]> = [[13, 30], [14, 40], [15, 50], [16, 60]];
  for (const [teen, tens] of pairs) {
    if ((e === teen && t === tens) || (e === tens && t === teen)) {
      return `${toFrench(teen)} (${teen}) and ${toFrench(tens)} (${tens}) sound alike: -ze is a teen, -te or -ante is a ten.`;
    }
  }
  if (e >= 10 && t >= 10 && Math.floor(e / 10) === t % 10 && e % 10 === Math.floor(t / 10) && sameHundreds) {
    return `Mind the order of the digits: it is ${expected}, not ${typed}.`;
  }
  return null;
}

function answerSlip(answer: Answer, typed: unknown): string | null {
  if (answer.kind === 'int' && typeof typed === 'number') return numberSlip(answer.n, typed);
  return null;
}

/** Marks digits typed after reading or hearing the item. */
export function judgeDigits(item: NumberItem, typed: string): Verdict {
  const a = item.answer;
  const cannotRead = () => wrong([`I couldn’t read that. ${HOW_TO_WRITE[a.kind]}`]);
  switch (a.kind) {
    case 'int': {
      const n = parseInteger(typed);
      if (n === null) return cannotRead();
      return n === a.n ? perfect() : wrong([answerSlip(a, n)].filter((s): s is string => !!s));
    }
    case 'money': {
      const cents = parseMoney(typed);
      if (cents === null) return cannotRead();
      if (cents === a.cents) return perfect();
      const notes: string[] = [];
      if (Math.floor(cents / 100) === Math.floor(a.cents / 100)) {
        const slip = numberSlip(a.cents % 100, cents % 100);
        if (slip) notes.push(`The cents: ${slip}`);
      } else if (cents % 100 === a.cents % 100) {
        const slip = numberSlip(Math.floor(a.cents / 100), Math.floor(cents / 100));
        if (slip) notes.push(`The euros: ${slip}`);
      }
      return wrong(notes);
    }
    case 'date': {
      const d = parseDate(typed);
      if (!d) return cannotRead();
      if (d.day === a.day && d.month === a.month && d.year === a.year) return perfect();
      const notes: string[] = [];
      if (d.day === a.month && d.month === a.day) notes.push('In French the day comes first, then the month.');
      else if (d.day !== a.day) {
        const slip = numberSlip(a.day, d.day);
        if (slip) notes.push(`The day: ${slip}`);
      } else if (d.year !== null && a.year !== null && d.year !== a.year) {
        const slip = numberSlip(a.year, d.year);
        if (slip) notes.push(`The year: ${slip}`);
      }
      return wrong(notes);
    }
    case 'time': {
      const t = parseTime(typed);
      if (!t) return cannotRead();
      const hourOk = a.mod12 ? t.h % 12 === a.h % 12 : t.h === a.h;
      if (hourOk && t.m === a.m) return perfect();
      const notes: string[] = [];
      if (hourOk && t.m !== a.m) {
        const slip = numberSlip(a.m, t.m);
        if (slip) notes.push(`The minutes: ${slip}`);
      } else if (!a.mod12 && t.h % 12 === a.h % 12 && t.m === a.m) {
        notes.push('On the 24-hour clock the afternoon hours run on from 13 to 23.');
      } else if (a.mod12 && t.m === a.m + 15) {
        notes.push('Past the half hour French counts back: moins le quart is 15 minutes before the next hour.');
      }
      return wrong(notes);
    }
    case 'phone': {
      const digits = typed.replace(/[\s.\-\u00a0\u202f]/g, '');
      if (!/^\d+$/.test(digits)) return cannotRead();
      if (digits === a.digits) return perfect();
      const notes: string[] = [];
      if (digits.length === a.digits.length) {
        const wrongPairs: string[] = [];
        for (let i = 0; i < a.digits.length; i += 2) {
          if (digits.slice(i, i + 2) !== a.digits.slice(i, i + 2)) wrongPairs.push(a.digits.slice(i, i + 2));
        }
        const spoken = wrongPairs.map(p => toFrench(Number(p)));
        if (wrongPairs.length) notes.push(`Check ${wrongPairs.length === 1 ? 'the pair' : 'the pairs'} ${wrongPairs.join(', ')} (${spoken.join(', ')}).`);
      } else {
        notes.push('A French phone number has ten digits, read as five pairs.');
      }
      return wrong(notes);
    }
  }
}

// ── words ────────────────────────────────────────────────────────────────────

const normalise = (s: string) => tokens(s).join(' ');
const stripAccents = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '');

const PLURAL_FORMS: Record<string, string> = {
  cents: 'cent', vingts: 'vingt', euros: 'euro', heures: 'heure', centimes: 'centime', minutes: 'minute',
};
const NUMBER_PLURALS = new Set(['cents', 'cent', 'vingts', 'vingt']);

const singular = (w: string) => PLURAL_FORMS[w] ?? w;

/** The words with spelling quirks put aside: no accents, no "et", no plural s. */
function skeleton(s: string): string {
  return tokens(stripAccents(s))
    .filter(w => w !== 'et')
    .map(singular)
    .join(' ');
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length];
}

const REAL_WORDS = new Set<string>([
  'zero', 'un', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize',
  'quatorze', 'quinze', 'seize', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'cent', 'mille', 'million',
  'le', 'la', 'et', 'demi', 'demie', 'quart', 'moins', 'midi', 'minuit', 'pile', 'premier',
  ...MONTHS.map(m => stripAccents(m)), ...WEEKDAYS,
]);

/** Differences between what was written and one accepted spelling that only touch spelling quirks. */
function quirkNotes(typed: string, accepted: string): string[] {
  const notes: string[] = [];
  const t = tokens(stripAccents(typed));
  const x = tokens(stripAccents(accepted));
  const count = (list: string[]) => list.filter(w => w === 'et').length;
  if (count(t) !== count(x)) {
    notes.push(
      count(t) < count(x)
        ? 'There is an “et” here: vingt et un, soixante et onze, et quart. (But quatre-vingt-un and cent un have none.)'
        : 'No “et” here: only 21, 31, 41, 51, 61 and 71 take it (vingt et un), and times like et quart or et demie.',
    );
  }
  const noEt = (list: string[]) => list.filter(w => w !== 'et');
  const t2 = noEt(t);
  const x2 = noEt(x);
  if (t2.join(' ') !== x2.join(' ')) {
    const at = t2.findIndex((w, i) => w !== x2[i]);
    notes.push(
      NUMBER_PLURALS.has(t2[at]) || NUMBER_PLURALS.has(x2[at])
        ? 'Cent and vingt take an s only when they are multiplied and nothing follows: quatre-vingts, deux cents (but quatre-vingt-un, deux cent trois).'
        : 'The word after the number takes an s when the number is more than one: deux euros, trois heures.',
    );
  }
  if (!notes.length && normalise(typed) !== normalise(accepted)) notes.push('Mind the accents: zéro, février, août, décembre.');
  return notes;
}

/** Marks a number written out in French against every spelling that is right. */
export function judgeWords(item: NumberItem, typed: string): Verdict {
  const accepted = [item.french, ...item.alts];
  const written = normalise(typed);
  if (!written) return wrong(['Write the number in French words.']);
  if (accepted.some(a => normalise(a) === written)) return perfect();

  const reading = item.answer.kind === 'int' ? fromFrench(typed) : null;
  const target = item.answer.kind === 'int' ? item.answer.n : null;

  // Belgian and Swiss words: a real number, just not the one the exam expects
  if (target !== null && reading === target && tokens(typed).some(w => (REGIONAL_WORDS as readonly string[]).includes(w))) {
    return almost([`Septante, huitante and nonante are used in Belgium and Switzerland. In France, and in the exam, say ${item.french}.`]);
  }

  const skel = skeleton(typed);
  const hit = accepted.find(a => skeleton(a) === skel);
  if (hit && (target === null || reading === null || reading === target)) return almost(quirkNotes(typed, hit));

  // one letter off, in a word that is not itself another number
  const typedTokens = tokens(stripAccents(typed));
  for (const a of accepted) {
    const want = tokens(stripAccents(a));
    if (want.length !== typedTokens.length) continue;
    const diffs = want.map((_, i) => i).filter(i => want[i] !== typedTokens[i]);
    if (diffs.length !== 1) continue;
    const i = diffs[0];
    if (editDistance(want[i], typedTokens[i]) === 1 && !REAL_WORDS.has(typedTokens[i])) {
      return almost([`Check the spelling of “${tokens(a)[i]}”.`]);
    }
  }

  const notes: string[] = [];
  if (reading !== null && target !== null && reading !== target) {
    notes.push(`What you wrote is ${groupDigits(reading)}.`);
    const slip = numberSlip(target, reading);
    if (slip) notes.push(slip);
  }
  return wrong(notes);
}
