import { conjugate, formsFor, subjectsFor } from '../../domain/conjugation/conjugate';
import type { Conjugation, FormId, SubjectId, Verb } from '../../domain/conjugation/types';
import { readings, tidy } from './judge';

/**
 * What "sounds the same" means for the forms of one verb.
 *
 * French spells many endings that are not said: mange, manges and mangent are
 * one sound; parlais, parlait and parlaient are one sound; parlé, parler and
 * parlez are one sound. The ear cannot tell those apart, so:
 *  - a *spoken* answer is accepted when its sound key matches (the recogniser
 *    will write one of the spellings; which one is not the learner's doing);
 *  - a *heard* question never offers two choices with the same key;
 *  - feedback names the forms that sound alike, so the spelling lesson is clear.
 *
 * The key comes in two strengths. The **strict** key keeps the closed é of
 * parlez / parlé / parler / j'ai apart from the open è of parlait / parlais /
 * parlaient / il est: they are different tenses (vous parlez, il parlait), and
 * a spoken answer must not hide that. The **loose** key merges them, because a
 * listener, a speaker with a regional accent or a recogniser can mix them up
 * (je parlerai / je parlerais): a "which did you hear?" question must never
 * offer two such choices. It is built to compare forms of the same verb — it
 * is not a phonetic transcription.
 */

/** Closed é: parlé, parlée, parler, parlez, and j'ai, je parlerai. */
const E_CLOSED = /(?:ées|ée|és|é|ez|er|ai)$/;
/** Open è: parlais, parlait, parlaient, il est, tu es. */
const E_OPEN = /(?:aient|ais|ait|aies|aie|è|ê)$/;
/** vient and tient are not third-person plurals, so their -ent is not silent like parlent's. */
const NOT_PLURAL_ENT = /(?:vient|tient)$/;

/** Flattens every mark except é, è, ê, which carry the sound. */
function prefold(w: string): string {
  return w
    .replace(/[àâä]/g, 'a')
    .replace(/[îï]/g, 'i')
    .replace(/[ôö]/g, 'o')
    .replace(/[ùûü]/g, 'u')
    .replace(/ç/g, 'c')
    .replace(/œ/g, 'oe')
    .replace(/ë/g, 'e');
}

function wordKey(raw: string, loose: boolean): string {
  let w = prefold(raw);
  const open = loose ? '#' : '$';
  if (w === 'es' || w === 'est') {
    w = open;
  } else if (E_OPEN.test(w)) {
    w = `${w.replace(E_OPEN, '')}${open}`;
  } else if (E_CLOSED.test(w)) {
    w = `${w.replace(E_CLOSED, '')}#`;
  } else if (NOT_PLURAL_ENT.test(w)) {
    w = w.slice(0, -1);
  } else if (w.length > 4 && w.endsWith('ent')) {
    w = w.slice(0, -3);
  } else if (w.length > 2 && w.endsWith('es')) {
    w = w.slice(0, -2);
  } else if (w.length > 2 && w.endsWith('e')) {
    w = w.slice(0, -1);
  } else if (w.length > 1 && /[stx]$/.test(w)) {
    w = w.slice(0, -1);
    if (w.length > 2 && /[nr][dt]$/.test(w)) w = w.slice(0, -1);
  } else if (w.length > 3 && /[nr]d$/.test(w)) {
    w = w.slice(0, -1);
  }
  return w.replace(/[éèê]/g, 'e');
}

/** The sound of a verb phrase without its subject, one key per word. Strict unless `loose`. */
export function soundKey(text: string, loose = false): string {
  return tidy(text)
    .split(/[^a-zàâäçéèêëîïôöùûüœ]+/)
    .filter(Boolean)
    .map(w => wordKey(w, loose))
    .join(' ');
}

/** Il and ils (elle and elles) are said the same before a consonant. */
const SUBJECT_SOUND: Record<SubjectId, string> = {
  je: 'je', tu: 'tu', il: 'il', ils: 'il', elle: 'elle', elles: 'elle', on: 'on', nous: 'nous', vous: 'vous',
};

/**
 * The key for a whole phrase: the subject is part of what is heard. Loose, because it
 * decides which choices may sit side by side in a question.
 */
export function phraseSoundKey(subject: SubjectId | null, answer: string): string {
  return `${subject ? SUBJECT_SOUND[subject] : '-'}|${soundKey(answer, true)}`;
}

export interface SpokenMark {
  heard: boolean;
  /** Matched only because the endings sound alike, not because it is spelt that way. */
  bySound: boolean;
}

/** Whether what the recogniser wrote is the answer asked for, by spelling or by sound. */
export function markSpoken(expected: Conjugation, transcript: string): SpokenMark {
  const reads = readings(transcript).filter(r => r !== '');
  if (reads.length === 0) return { heard: false, bySound: false };
  const accepted = [expected.answer, ...expected.alts];
  const spelt = new Set(accepted.flatMap(a => readings(a)));
  if (reads.some(r => spelt.has(r))) return { heard: true, bySound: false };
  const keys = new Set(accepted.map(a => soundKey(a)));
  if (reads.some(r => keys.has(soundKey(r)))) return { heard: true, bySound: true };
  return { heard: false, bySound: false };
}

/**
 * The other forms of this verb that sound exactly like the answer, for the
 * feedback line "These sound the same: mange, manges, mangent": one phrase per
 * distinct spelling, the same tense first.
 */
export function soundAlikes(verb: Verb, form: FormId, expected: Conjugation, limit = 4): string[] {
  const target = soundKey(expected.answer);
  // one phrase per distinct spelling: il mange and elle mange are one answer
  const seen = new Set<string>([expected.answer]);
  const out: string[] = [];
  const consider = (f: FormId, s: SubjectId | null) => {
    const c = conjugate(verb, f, s);
    if (!c || seen.has(c.answer) || soundKey(c.answer) !== target) return;
    seen.add(c.answer);
    out.push(c.phrase);
  };
  // the same tense first, then the rest
  const subjects = form === 'participe-passe' || form === 'participe-present' ? [null] : subjectsFor(verb, form);
  for (const s of subjects) consider(form, s);
  for (const f of formsFor(verb)) {
    if (f === form) continue;
    const ss = f === 'participe-passe' || f === 'participe-present' ? [null] : subjectsFor(verb, f);
    for (const s of ss) consider(f, s);
    if (out.length >= limit) break;
  }
  return out.slice(0, limit);
}
