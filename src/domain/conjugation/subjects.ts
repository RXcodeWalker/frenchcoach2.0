import type { Slot, SubjectId } from './types';

export interface Subject {
  id: SubjectId;
  text: string;
  slot: Slot;
  gender: 'm' | 'f' | 'x';
  plural: boolean;
}

export const SUBJECTS: readonly Subject[] = [
  { id: 'je', text: 'je', slot: 0, gender: 'x', plural: false },
  { id: 'tu', text: 'tu', slot: 1, gender: 'x', plural: false },
  { id: 'il', text: 'il', slot: 2, gender: 'm', plural: false },
  { id: 'elle', text: 'elle', slot: 2, gender: 'f', plural: false },
  { id: 'on', text: 'on', slot: 2, gender: 'm', plural: false },
  { id: 'nous', text: 'nous', slot: 3, gender: 'x', plural: true },
  { id: 'vous', text: 'vous', slot: 4, gender: 'x', plural: true },
  { id: 'ils', text: 'ils', slot: 5, gender: 'm', plural: true },
  { id: 'elles', text: 'elles', slot: 5, gender: 'f', plural: true },
];

export const SUBJECT_IDS: readonly SubjectId[] = SUBJECTS.map(s => s.id);

const BY_ID = new Map(SUBJECTS.map(s => [s.id, s] as const));

export function subjectOf(id: SubjectId): Subject {
  const s = BY_ID.get(id);
  if (!s) throw new Error(`unknown subject ${id}`);
  return s;
}

/** The subjects the imperative has. */
export const IMPERATIVE_SUBJECTS: readonly SubjectId[] = ['tu', 'nous', 'vous'];

const VOWEL_START = /^[aeiouyàâäéèêëîïôöùûüœæ]/;

/** Whether a word starting with `next` takes an elided clitic before it (j'ai, l'eau, qu'il, m'habille). */
export function elides(next: string, hAspire = false): boolean {
  const w = next.normalize('NFC').toLowerCase();
  if (w.startsWith('h')) return !hAspire;
  return VOWEL_START.test(w);
}

const CLITICS: Record<string, string> = { je: "j'", me: "m'", te: "t'", se: "s'", que: "qu'", ne: "n'" };

/**
 * Joins words left to right, eliding a clitic before a vowel or a mute h:
 * ["je", "ai", "mangé"] → "j'ai mangé"; ["que", "il", "mange"] → "qu'il mange".
 * `hAspire` only changes the outcome for a word that starts with h (no subject does).
 */
export function joinWords(words: readonly string[], hAspire = false): string {
  let out = '';
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = words[i + 1];
    if (next !== undefined && CLITICS[w] && elides(next, hAspire)) {
      out += CLITICS[w];
    } else {
      out += w + (next === undefined ? '' : ' ');
    }
  }
  return out;
}
