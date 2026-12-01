/**
 * French cardinal numbers, in both directions. Written for this app from the
 * grammar itself (no outside table): `toFrench` spells a whole number the
 * standard way (soixante-dix, quatre-vingt-dix-sept, "et" only where French
 * wants it), `fromFrench` reads what a learner typed, including the spellings
 * a learner is likely to meet (hyphenless, reformed, Belgian/Swiss, "dix-neuf
 * cent" for a year). Pure: no clock, randomness or storage.
 */

export const MAX_NUMBER = 999_999_999;

const UNITS = [
  'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize',
] as const;
const TENS = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'] as const;

export interface WordOptions {
  /** "une" for the last un (heures, minutes): vingt et une. */
  feminine?: boolean;
}

/** 0 to 19 as a word; 17–19 are dix-sept, dix-huit, dix-neuf. */
function small(n: number, feminine: boolean): string {
  if (n === 1) return feminine ? 'une' : 'un';
  return n < 17 ? UNITS[n] : `dix-${UNITS[n - 10]}`;
}

/** 1 to 99. `final` is true when nothing follows, which is when quatre-vingts takes its s. */
function below100(n: number, final: boolean, feminine: boolean): string {
  if (n < 20) return small(n, feminine);
  if (n < 70) {
    const tens = TENS[Math.floor(n / 10)];
    const unit = n % 10;
    if (unit === 0) return tens;
    if (unit === 1) return `${tens} et ${feminine ? 'une' : 'un'}`;
    return `${tens}-${UNITS[unit]}`;
  }
  if (n < 80) {
    // 70–79 are sixty plus ten to nineteen; only 71 takes "et"
    const rest = n - 60;
    return rest === 11 ? 'soixante et onze' : `soixante-${small(rest, false)}`;
  }
  // 80–99 are four twenties plus zero to nineteen: no "et", not even in 81 and 91
  const rest = n - 80;
  if (rest === 0) return final ? 'quatre-vingts' : 'quatre-vingt';
  return `quatre-vingt-${small(rest, feminine)}`;
}

/** 1 to 999. A multiplied cent takes an s only when nothing follows (deux cents, deux cent trois). */
function below1000(n: number, final: boolean, feminine: boolean): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (hundreds === 1) parts.push('cent');
  else if (hundreds > 1) parts.push(`${UNITS[hundreds]} cent${rest === 0 && final ? 's' : ''}`);
  if (rest > 0) parts.push(below100(rest, final, feminine));
  return parts.join(' ');
}

/** A whole number from 0 to 999 999 999 in words. */
export function toFrench(n: number, options: WordOptions = {}): string {
  if (!Number.isInteger(n) || n < 0 || n > MAX_NUMBER) throw new RangeError(`toFrench: ${n} is not a whole number from 0 to ${MAX_NUMBER}`);
  if (n === 0) return 'zéro';
  const feminine = options.feminine ?? false;
  const millions = Math.floor(n / 1_000_000);
  const thousands = Math.floor((n % 1_000_000) / 1000);
  const tail = n % 1000;
  const parts: string[] = [];
  if (millions > 0) parts.push(`${below1000(millions, true, false)} million${millions > 1 ? 's' : ''}`);
  if (thousands === 1) parts.push('mille');
  else if (thousands > 1) parts.push(`${below1000(thousands, false, false)} mille`);
  if (tail > 0) parts.push(below1000(tail, true, feminine));
  return parts.join(' ');
}

const VALUES: Record<string, number> = {
  zero: 0, zéro: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9,
  dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16,
  vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60,
  septante: 70, huitante: 80, octante: 80, nonante: 90,
};

/** The words used in Belgium and Switzerland. Understood, but not what the exam expects. */
export const REGIONAL_WORDS = ['septante', 'huitante', 'octante', 'nonante'] as const;

/** Lower-case words with hyphens, apostrophes and punctuation turned into spaces. Accents stay. */
export function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFC')
    .replace(/[-‐‑–—_.,;:!?'’"«»()]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Reads French number words as a whole number, or null when the words are not
 * a number. Lenient about spelling (hyphens, accents, a missing "et", plural
 * s) and strict about structure: the caller compares the spelling afterwards.
 */
export function fromFrench(text: string): number | null {
  const raw = tokens(text);
  if (raw.length === 0) return null;

  // quatre-vingt(s) is one number, 80: nothing else puts quatre right before vingt
  const words: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === 'quatre' && (raw[i + 1] === 'vingt' || raw[i + 1] === 'vingts')) {
      words.push('80');
      i++;
    } else {
      words.push(raw[i]);
    }
  }

  let total = 0;
  let cur = 0;
  let sawMillion = false;
  let sawThousand = false;
  for (const w of words) {
    if (w === 'et') continue;
    if (w === '80') {
      cur += 80;
    } else if (w in VALUES) {
      cur += VALUES[w];
    } else if (w === 'cent' || w === 'cents') {
      if (cur === 0) cur = 100;
      else if (cur >= 2 && cur <= 19) cur *= 100; // deux cents; dix-neuf cent (a year)
      else return null;
    } else if (w === 'mille' || w === 'mil') {
      if (sawThousand || cur >= 1000) return null;
      total += (cur === 0 ? 1 : cur) * 1000;
      cur = 0;
      sawThousand = true;
    } else if (w === 'million' || w === 'millions') {
      if (sawMillion || sawThousand || total > 0 || cur >= 1000) return null;
      total += (cur === 0 ? 1 : cur) * 1_000_000;
      cur = 0;
      sawMillion = true;
    } else {
      return null;
    }
  }
  const result = total + cur;
  return result <= MAX_NUMBER ? result : null;
}
