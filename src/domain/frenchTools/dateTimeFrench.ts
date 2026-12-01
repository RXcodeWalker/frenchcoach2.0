/**
 * French phrases for calendar dates and clock times (public date/time speaker).
 * Pure: no locale APIs — callers pass validated parts.
 */

import { cardinalWords } from '../transcription/spokenNumbers';
import { numberToFrenchWords } from './numberFrench';

const MONTHS = [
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

function wordsToPhrase(words: string[]): string {
  if (words.length === 0) return '';
  if (words.length === 1) return words[0];
  if (words.length === 3 && words[1] === 'et') return `${words[0]} et ${words[2]}`;
  return words.join(' ');
}

/** "le … janvier …" with day, month (1–12), year. */
export function dateToFrenchPhrase(day: number, month: number, year: number): string {
  if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1 || year > 9999) return '';
  const dayWords = wordsToPhrase(cardinalWords(day));
  const monthName = MONTHS[month - 1];
  const yearWords = numberToFrenchWords(year);
  if (!dayWords || !yearWords) return '';
  const article = day === 1 ? 'premier' : null;
  const dayPart = article && day === 1 ? 'le premier' : `le ${dayWords}`;
  return `${dayPart} ${monthName} ${yearWords}`;
}

/**
 * Spoken time: 24-hour style as in France (e.g. 14h30 → « quatorze heures trente »).
 * Minutes 0 → « … heures » only; 15 → « … heures quinze »; 30 → « … heures trente ».
 */
export function timeToFrenchPhrase(hours: number, minutes: number): string {
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return '';
  const hWords = hours === 1 ? 'une' : wordsToPhrase(cardinalWords(hours));
  const hourNoun = hours === 1 ? 'heure' : 'heures';
  if (minutes === 0) return `${hWords} ${hourNoun}`;
  if (minutes === 15) return `${hWords} ${hourNoun} quinze`;
  if (minutes === 30) return `${hWords} ${hourNoun} trente`;
  if (minutes === 45) return `${hWords} ${hourNoun} quarante-cinq`;
  const mWords = wordsToPhrase(cardinalWords(minutes));
  return `${hWords} ${hourNoun} ${mWords}`;
}

export { MONTHS };