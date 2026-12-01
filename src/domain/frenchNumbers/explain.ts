import { toFrench } from './words';

/**
 * Why a number is built the way it is. Used by the Number lab and shown with
 * an answer: the point of Number Blitz is the logic behind 70 to 99, not just
 * the word. Each line is one plain sentence.
 */
export function breakdown(n: number): string[] {
  const lines: string[] = [];
  const r = n % 100;

  if (r >= 70 && r <= 79) {
    lines.push(`${toFrench(r)} is soixante + ${toFrench(r - 60)}: 60 + ${r - 60} = ${r}.`);
  } else if (r === 80) {
    lines.push('Quatre-vingts is 4 × 20 = 80. It takes an s only when nothing follows it.');
  } else if (r >= 81 && r <= 99) {
    lines.push(`${toFrench(r)} is quatre-vingt + ${toFrench(r - 80)}: 4 × 20 + ${r - 80} = ${r}.`);
  }

  if (r === 21 || r === 31 || r === 41 || r === 51 || r === 61 || r === 71) {
    lines.push(`The “et” joins un or onze to a ten: ${toFrench(r)}.`);
  } else if (r === 81 || r === 91) {
    lines.push(`No “et” after quatre-vingt: ${toFrench(r)}.`);
  }

  const hundreds = Math.floor(n / 100) % 10;
  if (hundreds >= 2 && r === 0 && n % 1000 !== 0) {
    lines.push('Cent takes an s when it is multiplied and nothing follows: deux cents, but deux cent trois.');
  } else if (hundreds === 1) {
    lines.push('One hundred is just cent, never “un cent”.');
  }

  if (n >= 1000 && n < 2000) lines.push('1 000 to 1 999 start with plain mille, never “un mille”.');
  else if (n >= 2000 && n < 1_000_000) lines.push('Mille never takes an s: deux mille, trente mille.');
  if (n >= 1_000_000) lines.push('Million is a noun: un million, but deux millions.');

  return lines.slice(0, 3);
}
