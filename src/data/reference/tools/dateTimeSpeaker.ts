import { numberToFrench } from './numberConverter';
import type { FrenchDateTimeResult } from './types';

const DAYS_FR = [
  'dimanche',
  'lundi',
  'mardi',
  'mercredi',
  'jeudi',
  'vendredi',
  'samedi',
] as const;

const MONTHS_FR = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
] as const;

function hourWord12(h: number): string {
  if (h === 1) return 'une heure';
  return `${numberToFrench(h, 'france').words} heures`;
}

function hourWord24(h: number): string {
  if (h === 0) return 'zéro heure';
  if (h === 1) return 'une heure';
  if (h === 21) return 'vingt et une heures';
  return `${numberToFrench(h, 'france').words} heures`;
}

function minuteWord(m: number): string {
  if (m === 1) return 'une';
  if (m === 21) return 'vingt et une';
  if (m === 31) return 'trente et une';
  if (m === 41) return 'quarante et une';
  if (m === 51) return 'cinquante et une';
  return numberToFrench(m, 'france').words;
}

function formatTime12h(hour24: number, minute: number): { base: string; withPeriod: string } {
  const isNoonHour = hour24 === 12;
  const isMidnightHour = hour24 === 0;

  let period = '';
  if (hour24 >= 1 && hour24 < 12) period = 'du matin';
  else if (hour24 >= 13 && hour24 < 18) period = "de l'après-midi";
  else if (hour24 >= 18 && hour24 <= 23) period = 'du soir';

  // Exact midnight or noon
  if (minute === 0) {
    if (isMidnightHour) return { base: 'il est minuit', withPeriod: 'il est minuit' };
    if (isNoonHour) return { base: 'il est midi', withPeriod: 'il est midi' };
    const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
    const base = `il est ${hourWord12(h12)}`;
    return { base, withPeriod: period ? `${base} ${period}` : base };
  }

  // Quarter past, half past, quarter to, and > 35 ("moins ...")
  if (minute <= 34) {
    let head: string;
    if (isMidnightHour) head = 'il est minuit';
    else if (isNoonHour) head = 'il est midi';
    else head = `il est ${hourWord12(hour24 % 12 === 0 ? 12 : hour24 % 12)}`;

    let base: string;
    if (minute === 15) {
      base = `${head} et quart`;
    } else if (minute === 30) {
      base = isMidnightHour || isNoonHour ? `${head} et demi` : `${head} et demie`;
    } else {
      base = `${head} ${minuteWord(minute)}`;
    }

    const canAppendPeriod = !isMidnightHour && !isNoonHour && period;
    return { base, withPeriod: canAppendPeriod ? `${base} ${period}` : base };
  }

  // Minutes 35..59 -> next hour minus remaining minutes
  const nextHour24 = (hour24 + 1) % 24;
  const remaining = 60 - minute;

  let nextHead: string;
  let nextPeriod = period;
  if (nextHour24 === 0) {
    nextHead = 'il est minuit';
    nextPeriod = '';
  } else if (nextHour24 === 12) {
    nextHead = 'il est midi';
    nextPeriod = '';
  } else {
    nextHead = `il est ${hourWord12(nextHour24 % 12 === 0 ? 12 : nextHour24 % 12)}`;
    if (nextHour24 >= 1 && nextHour24 < 12) nextPeriod = 'du matin';
    else if (nextHour24 >= 13 && nextHour24 < 18) nextPeriod = "de l'après-midi";
    else if (nextHour24 >= 18) nextPeriod = 'du soir';
  }

  const base =
    remaining === 15
      ? `${nextHead} moins le quart`
      : `${nextHead} moins ${minuteWord(remaining)}`;

  return {
    base,
    withPeriod: nextPeriod ? `${base} ${nextPeriod}` : base,
  };
}

function formatTime24h(hour24: number, minute: number): string {
  const head = `il est ${hourWord24(hour24)}`;
  if (minute === 0) return head;
  return `${head} ${minuteWord(minute)}`;
}

export function formatFrenchDateTime(isoDate: string, isoTime: string): FrenchDateTimeResult {
  const dateParts = isoDate.split('-').map(Number);
  const timeParts = isoTime.split(':').map(Number);

  if (dateParts.length !== 3 || dateParts.some((n) => Number.isNaN(n))) {
    throw new Error('Invalid date format. Expected YYYY-MM-DD.');
  }
  if (timeParts.length < 2 || timeParts.slice(0, 2).some((n) => Number.isNaN(n))) {
    throw new Error('Invalid time format. Expected HH:MM.');
  }

  const [year, month, day] = dateParts;
  const [hour24, minute] = timeParts;

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new RangeError('Date values out of range.');
  }
  if (hour24 < 0 || hour24 > 23 || minute < 0 || minute > 59) {
    throw new RangeError('Time values out of range.');
  }

  // Construct in UTC so weekday never shifts by local timezone
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const dayOfWeek = DAYS_FR[utcDate.getUTCDay()];
  const monthName = MONTHS_FR[month - 1];

  const dayWritten = day === 1 ? '1er' : String(day);
  const daySpoken = day === 1 ? 'premier' : numberToFrench(day, 'france').words;
  const yearSpoken = numberToFrench(year, 'france').words;

  const dateText = `le ${dayOfWeek} ${dayWritten} ${monthName} ${year}`;
  const dateSpoken = `le ${dayOfWeek} ${daySpoken} ${monthName} ${yearSpoken}`;

  const { base: time12h, withPeriod: time12hWithPeriod } = formatTime12h(hour24, minute);
  const time24h = formatTime24h(hour24, minute);

  const notes: string[] = [
    'Days of the week and months are never capitalized in French unless they start a sentence.',
  ];
  if (day === 1) {
    notes.push('The 1st of the month uses the ordinal "1er" (premier), while 2–31 use cardinal numbers.');
  }
  if (hour24 === 12 || hour24 === 0) {
    notes.push('In 12-hour conversational French, 12:00 is "midi" and 00:00 is "minuit" (never "douze heures").');
  }
  if (minute === 30 && (hour24 === 12 || hour24 === 0)) {
    notes.push('After midi and minuit, use "et demi" (masculine). After heures, use "et demie" (feminine).');
  } else if (minute === 30) {
    notes.push('"Et demie" agrees in gender with "heure(s)" (feminine).');
  }
  if (minute === 45) {
    notes.push('"Moins le quart" means quarter to the next hour.');
  }
  if (hour24 === 1 || hour24 === 13 || hour24 === 21) {
    notes.push('"Heure" is feminine, so 1 is "une heure" and 21 is "vingt et une heures".');
  }

  return {
    isoDate,
    isoTime,
    dateText,
    dateSpoken,
    time12h,
    time12hWithPeriod,
    time24h,
    dayOfWeek,
    monthName,
    notes,
  };
}
