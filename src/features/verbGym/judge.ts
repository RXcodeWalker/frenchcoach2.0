import { conjugate, formsFor, subjectsFor } from '../../domain/conjugation/conjugate';
import { inferModel, principalOf } from '../../domain/conjugation/verb';
import { REGULAR_MODELS, SPELLING_MODELS } from '../../domain/conjugation/models';
import type { Conjugation, FormId, SubjectId, Verb } from '../../domain/conjugation/types';

/**
 * How Verb Gym marks one typed answer (pure; no clock, no server).
 *
 *   correct  the accepted spelling, once capitals, spacing, a typed subject
 *            pronoun ("j'ai mangé" for "ai mangé") and a hyphen read as a space
 *            are set aside.
 *   accent   the right letters with a missing or wrong accent (mange for mangé).
 *            Half credit: in French the accent is often the whole answer.
 *   close    one letter away. No credit, but the message says it is a slip.
 *   wrong    anything else. `diagnose` then says what the answer actually was.
 */

export type Verdict = 'correct' | 'accent' | 'close' | 'wrong';

export interface Mark {
  verdict: Verdict;
  /** The accepted spelling it matched, or the nearest one. */
  expected: string;
}

/** Lower case, straight apostrophes, single spaces, no closing punctuation. */
export function tidy(input: string): string {
  return input
    .normalize('NFC')
    .toLowerCase()
    .replace(/[‘’ʼ`´]/g, "'")
    .replace(/'\s+/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/[.!?,;:…]+$/g, '')
    .trim();
}

const LEAD = /^(?:que |qu')?(?:je |j'|tu |il |elle |on |nous |vous |ils |elles )/;

/** Drops a subject pronoun typed before the verb ("que tu manges" → "manges"), if something is left. */
export function stripLead(text: string): string {
  const rest = text.replace(LEAD, '');
  return rest === '' ? text : rest;
}

/** A hyphen reads as a space (lave-toi = lave toi). */
const squash = (s: string) => s.replace(/-/g, ' ').replace(/\s+/g, ' ').trim();

/** Accents, cedillas and ligatures off. */
export function foldAccents(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae');
}

/** Optimal string alignment distance: insert, delete, substitute or swap neighbours, each 1. */
export function editDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** What a typed answer is reduced to before it is compared. */
export function reduceTyped(input: string): string {
  return squash(stripLead(tidy(input)));
}

/**
 * The ways a typed answer can be read: as typed, and with a leading subject
 * pronoun taken off. Both are needed: "nous levons" is the whole answer for
 * "nous" + se lever (the reflexive pronoun is nous too), yet "nous finissons"
 * is the pronoun plus the answer for finir.
 */
export function readings(input: string): string[] {
  const raw = squash(tidy(input));
  const stripped = squash(stripLead(tidy(input)));
  return stripped === raw ? [raw] : [raw, stripped];
}

export function markTyped(expected: Conjugation, input: string): Mark {
  const accepted = [expected.answer, ...expected.alts];
  const reads = readings(input).filter(r => r !== '');
  if (reads.length === 0) return { verdict: 'wrong', expected: expected.answer };

  for (const typed of reads) {
    const exact = accepted.find(a => squash(tidy(a)) === typed);
    if (exact !== undefined) return { verdict: 'correct', expected: exact };
  }
  for (const typed of reads) {
    const folded = foldAccents(typed);
    const accent = accepted.find(a => foldAccents(squash(tidy(a))) === folded);
    if (accent !== undefined) return { verdict: 'accent', expected: accent };
  }

  let nearest = expected.answer;
  let best = Infinity;
  for (const typed of reads) {
    const folded = foldAccents(typed);
    for (const a of accepted) {
      const dist = editDistance(folded, foldAccents(squash(tidy(a))));
      if (dist < best) {
        best = dist;
        nearest = a;
      }
    }
  }
  const budget = foldAccents(nearest).length >= 12 ? 2 : 1;
  if (best <= budget && nearest.length >= 4) return { verdict: 'close', expected: nearest };
  return { verdict: 'wrong', expected: nearest };
}

// ── what a wrong answer actually was ────────────────────────────────────────

export type Diagnosis =
  /** The answer is a real form of this verb — just not the one asked for. */
  | { kind: 'other-form'; form: FormId; subject: SubjectId | null; phrase: string }
  | { kind: 'wrong-auxiliary'; should: 'avoir' | 'etre' }
  | { kind: 'agreement' }
  /** What a regular verb would do; this one does not. */
  | { kind: 'regularised'; regular: string }
  | { kind: 'no-reflexive' }
  | { kind: 'infinitive' };

const COMPOUND: ReadonlySet<FormId> = new Set<FormId>(['passe-compose', 'plus-que-parfait', 'futur-anterieur', 'conditionnel-passe', 'subjonctif-passe']);

/** Whether any reading of what was typed is one of the accepted spellings. */
function accepts(c: Conjugation | null, reads: readonly string[]): boolean {
  return !!c && [c.answer, ...c.alts].some(a => reads.includes(squash(tidy(a))));
}

/**
 * Explains a wrong (or "close") answer. Returns the most useful findings
 * first; empty when the answer is simply not a form of this verb.
 */
export function diagnose(verb: Verb, form: FormId, subject: SubjectId | null, input: string, expected: Conjugation): Diagnosis[] {
  const reads = readings(input).filter(r => r !== '');
  if (reads.length === 0) return [];
  const typed = reads[reads.length - 1];
  const out: Diagnosis[] = [];

  if (verb.reflexive) {
    const bare = squash(tidy(expected.answer)).replace(/^(?:me|te|se|nous|vous|m'|t'|s')\s?/, '').replace(/ (?:toi|nous|vous)$/, '');
    if (typed === bare && bare !== '') out.push({ kind: 'no-reflexive' });
  }

  if (typed === squash(tidy(verb.bare)) || typed === squash(tidy(verb.inf))) {
    if (form !== 'futur-proche') out.push({ kind: 'infinitive' });
  }

  if (COMPOUND.has(form) && verb.aux !== 'both' && !verb.reflexive) {
    const swapped: Verb = { ...verb, aux: verb.aux === 'avoir' ? 'etre' : 'avoir' };
    if (accepts(conjugate(swapped, form, subject), reads)) out.push({ kind: 'wrong-auxiliary', should: verb.aux });
  }

  if (COMPOUND.has(form) || form === 'participe-passe') {
    const pp = principalOf(verb).pp;
    const typedWords = typed.split(' ');
    const expectedWords = squash(tidy(expected.answer)).split(' ');
    const last = typedWords[typedWords.length - 1];
    if (
      typedWords.length === expectedWords.length &&
      typedWords.slice(0, -1).join(' ') === expectedWords.slice(0, -1).join(' ') &&
      pp.includes(last) &&
      !accepts(expected, reads)
    ) {
      out.push({ kind: 'agreement' });
    }
  }

  if (!REGULAR_MODELS.has(verb.model) && !SPELLING_MODELS.has(verb.model)) {
    try {
      const regular = conjugate({ ...verb, model: inferModel(verb.bare) }, form, subject);
      if (regular && accepts(regular, reads) && !accepts(expected, reads)) out.push({ kind: 'regularised', regular: regular.answer });
    } catch {
      // a verb whose ending no regular family fits has no regular form to confuse
    }
  }

  // The answer is a real form of this verb, just another one. Same person first, then same tense.
  const others: { score: number; d: Diagnosis }[] = [];
  for (const f of formsFor(verb)) {
    const subjects = f === 'participe-passe' || f === 'participe-present' ? [null] : subjectsFor(verb, f);
    for (const s of subjects) {
      if (f === form && s === subject) continue;
      const c = conjugate(verb, f, s);
      if (!c || !accepts(c, reads)) continue;
      // the most useful thing to say first: the same tense for another person, then another tense for the same person
      const score = f === form ? 0 : s === subject ? 1 : 2;
      others.push({ score, d: { kind: 'other-form', form: f, subject: s, phrase: c.phrase } });
    }
  }
  others.sort((a, b) => a.score - b.score);
  for (const o of others.slice(0, 2)) out.push(o.d);
  return out;
}

export interface Judged {
  mark: Mark;
  diagnoses: Diagnosis[];
}

/**
 * The one call the game makes for a typed answer. A "close" or "accent" result
 * is only that when the text is not itself a real form of the verb: typing
 * mangeais when mangerais was asked is a different tense, not a typo.
 */
export function judgeTyped(verb: Verb, form: FormId, subject: SubjectId | null, input: string, expected: Conjugation): Judged {
  let mark = markTyped(expected, input);
  if (mark.verdict === 'correct') return { mark, diagnoses: [] };
  const diagnoses = diagnose(verb, form, subject, input, expected);
  if (mark.verdict !== 'wrong' && diagnoses.some(d => d.kind === 'other-form')) mark = { ...mark, verdict: 'wrong' };
  return { mark, diagnoses };
}
