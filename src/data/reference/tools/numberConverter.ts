import type { NumberBreakdownStep, NumberConversionResult, NumberDialect } from './types';

const UNITS = [
  'zéro',
  'un',
  'deux',
  'trois',
  'quatre',
  'cinq',
  'six',
  'sept',
  'huit',
  'neuf',
  'dix',
  'onze',
  'douze',
  'treize',
  'quatorze',
  'quinze',
  'seize',
  'dix-sept',
  'dix-huit',
  'dix-neuf',
] as const;

const TENS_STANDARD: Record<number, string> = {
  2: 'vingt',
  3: 'trente',
  4: 'quarante',
  5: 'cinquante',
  6: 'soixante',
};

export const NUMBER_PRESETS: readonly number[] = [
  0, 16, 21, 70, 71, 80, 81, 95, 100, 200, 1984, 2026, 80000, 1000000, 2500000,
] as const;

function convertUnder100(n: number, dialect: NumberDialect): string {
  if (n < 20) return UNITS[n];

  const ten = Math.floor(n / 10);
  const unit = n % 10;

  if (dialect === 'france') {
    if (ten === 7) {
      if (unit === 1) return 'soixante et onze';
      return `soixante-${UNITS[10 + unit]}`;
    }
    if (ten === 8) {
      if (unit === 0) return 'quatre-vingts';
      return `quatre-vingt-${UNITS[unit]}`;
    }
    if (ten === 9) {
      return `quatre-vingt-${UNITS[10 + unit]}`;
    }
  } else {
    // Belgian / Swiss: septante, huitante, nonante
    const wordMap: Record<number, string> = {
      7: 'septante',
      8: 'huitante',
      9: 'nonante',
    };
    if (ten >= 7) {
      const base = wordMap[ten];
      if (unit === 0) return base;
      if (unit === 1) return `${base} et un`;
      return `${base}-${UNITS[unit]}`;
    }
  }

  const base = TENS_STANDARD[ten];
  if (unit === 0) return base;
  if (unit === 1) return `${base} et un`;
  return `${base}-${UNITS[unit]}`;
}

function convertUnder1000(n: number, dialect: NumberDialect, allowPluralTail: boolean): string {
  if (n === 0) return '';
  if (n < 100) {
    const res = convertUnder100(n, dialect);
    if (!allowPluralTail && res === 'quatre-vingts') {
      return 'quatre-vingt';
    }
    return res;
  }

  const hundreds = Math.floor(n / 100);
  const rest = n % 100;

  const hundredPart =
    hundreds === 1
      ? 'cent'
      : rest === 0 && allowPluralTail
        ? `${UNITS[hundreds]} cents`
        : `${UNITS[hundreds]} cent`;

  if (rest === 0) return hundredPart;
  return `${hundredPart} ${convertUnder100(rest, dialect)}`;
}

interface ScaleChunk {
  value: number;
  singular: string;
  plural: string;
  invariable?: boolean;
  omitOne?: boolean;
}

export const MAX_SUPPORTED_NUMBER = 999_999_999_999;

export function numberToFrench(
  rawInput: number,
  dialect: NumberDialect = 'france',
): NumberConversionResult {
  if (!Number.isFinite(rawInput) || !Number.isInteger(rawInput) || rawInput < 0) {
    throw new RangeError('Please enter a non-negative whole number.');
  }
  if (rawInput > MAX_SUPPORTED_NUMBER) {
    throw new RangeError('Numbers up to 999,999,999,999 are supported.');
  }

  const breakdown: NumberBreakdownStep[] = [];

  if (rawInput === 0) {
    return {
      input: 0,
      dialect,
      words: 'zéro',
      breakdown: [{ value: '0', french: 'zéro', rule: 'Zero is always zéro.' }],
    };
  }

  const billions = Math.floor(rawInput / 1_000_000_000);
  const millions = Math.floor((rawInput % 1_000_000_000) / 1_000_000);
  const thousands = Math.floor((rawInput % 1_000_000) / 1_000);
  const remainder = rawInput % 1_000;

  const parts: string[] = [];

  const scales: ScaleChunk[] = [
    { value: billions, singular: 'milliard', plural: 'milliards' },
    { value: millions, singular: 'million', plural: 'millions' },
    { value: thousands, singular: 'mille', plural: 'mille', invariable: true, omitOne: true },
  ];

  for (const scale of scales) {
    if (scale.value === 0) continue;
    if (scale.omitOne && scale.value === 1) {
      parts.push(scale.singular);
      breakdown.push({
        value: scale.singular === 'mille' ? '1,000' : String(scale.value),
        french: scale.singular,
        rule: 'Mille is invariable and never takes "un" in front of it.',
      });
    } else {
      const chunkWords = convertUnder1000(scale.value, dialect, !scale.invariable);
      const scaleWord = scale.value > 1 ? scale.plural : scale.singular;
      const combined = `${chunkWords} ${scaleWord}`;
      parts.push(combined);
      if (scale.invariable) {
        breakdown.push({
          value: `${scale.value.toLocaleString('en-US')} × 1,000`,
          french: combined,
          rule: 'Mille never takes an -s, and cent / quatre-vingt drop their -s before mille.',
        });
      } else {
        breakdown.push({
          value: `${scale.value.toLocaleString('en-US')} × ${scale.singular}`,
          french: combined,
          rule: `${scale.singular} is a noun in French and takes -s when plural (${scale.value} > 1).`,
        });
      }
    }
  }

  if (remainder > 0) {
    const remWords = convertUnder1000(remainder, dialect, true);
    parts.push(remWords);
    breakdown.push({
      value: String(remainder),
      french: remWords,
      rule: describeRemainderRule(remainder, dialect),
    });
  }

  const words = parts.join(' ');
  const dialectNote = buildDialectNote(rawInput, dialect);

  return {
    input: rawInput,
    dialect,
    words,
    breakdown,
    dialectNote,
  };
}

function describeRemainderRule(n: number, dialect: NumberDialect): string {
  if (n < 20) return 'Numbers 1–19 each have a single-word or hyphenated form.';
  if (n === 80 && dialect === 'france') {
    return '80 is quatre-vingts (4 × 20) and takes a final -s when nothing follows it.';
  }
  if (n > 80 && n < 100 && dialect === 'france') {
    return 'From 81 to 99 in standard France French, quatre-vingt drops its -s and skips "et".';
  }
  if (n >= 70 && n < 80 && dialect === 'france') {
    return '70–79 in France French uses 60 + 10..19 (soixante-dix, soixante et onze, etc.).';
  }
  if (n >= 70 && n < 100 && dialect === 'belgium-swiss') {
    return 'Belgian/Swiss French uses regular base-10 forms: septante (70), huitante (80), nonante (90).';
  }
  if (n >= 100 && n % 100 === 0 && n > 100) {
    return 'Exact multiples of 100 (200, 300…) take an -s on cents when at the end of a number.';
  }
  if (n > 100) {
    return 'Cent drops its -s when followed by another number, and never takes "un" for 100.';
  }
  if (n % 10 === 1) {
    return 'Units ending in 1 (21, 31, 41, 51, 61…) join with "et un".';
  }
  return 'Compound tens and units are joined with a hyphen (-).';
}

function buildDialectNote(n: number, dialect: NumberDialect): string | undefined {
  const has70to99 =
    (n % 100 >= 70 && n % 100 <= 99) ||
    (Math.floor(n / 1_000) % 100 >= 70 && Math.floor(n / 1_000) % 100 <= 99) ||
    (Math.floor(n / 1_000_000) % 100 >= 70 && Math.floor(n / 1_000_000) % 100 <= 99);

  if (!has70to99) return undefined;

  if (dialect === 'france') {
    return 'Standard France French uses base-20 forms for 70–99 (soixante-dix, quatre-vingts, quatre-vingt-dix). Toggle to Belgian/Swiss to see septante, huitante, nonante.';
  }
  return 'Belgian & Swiss French: septante (70) and nonante (90) are used in both Belgium and Switzerland; huitante (80) is used in parts of Switzerland (while Belgium uses quatre-vingts).';
}
