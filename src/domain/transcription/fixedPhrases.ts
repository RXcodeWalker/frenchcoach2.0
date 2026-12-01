/**
 * Fixed expressions a recogniser writes with the wrong homophone. The sentence
 * around the word settles which one was said, because the other spelling cannot
 * stand there:
 *
 *  - « la grasse matinée » (sleeping in). « graisse » is a noun (fat) and
 *    « gras » is masculine; neither can describe « matinée ». Whisper writes
 *    « la graisse matinée », and the feedback then "corrected" a perfectly
 *    pronounced idiom into something the student never said.
 *
 * Only a phrase where the wrong form is impossible belongs here; anything that
 * could go either way (poisson / poison, ont / sont) is for the confirm screen.
 * The first letter's case is kept. Pure, idempotent, never touches anything else.
 */

interface FixedPhrase {
  /** The mis-heard words, which must be followed by `after`. */
  readonly wrong: RegExp;
  readonly right: string;
}

const FIXED_PHRASES: readonly FixedPhrase[] = [
  { wrong: /\b(gr)aisses?(\s+matinées?)\b/giu, right: '$1asse$2' },
  { wrong: /\b(gr)as(\s+matinées?)\b/giu, right: '$1asse$2' },
];

export function repairFixedPhrases(text: string): string {
  return FIXED_PHRASES.reduce((out, { wrong, right }) => out.replace(wrong, right), text);
}
