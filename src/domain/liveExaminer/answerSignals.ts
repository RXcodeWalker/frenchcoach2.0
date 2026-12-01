/**
 * Live examiner (prototype) — what kind of answer did the learner just give?
 *
 * Pure word rules on the live captions, no AI. Deliberately outside
 * `src/domain/igcse/`: this is a practice conversation, not the 0520 conduct
 * engine, and nothing here marks anything. All word lists and thresholds are
 * UNVALIDATED app heuristics.
 */

export type AnswerKind =
  /** Nothing heard. */
  | 'silent'
  /** "Pardon ?", "Je ne comprends pas", "Vous pouvez répéter ?" */
  | 'notUnderstood'
  /** "Je ne sais pas", "Aucune idée" */
  | 'dontKnow'
  /** A bare yes ("oui", "bien sûr") — invites "Pourquoi ?" */
  | 'yes'
  /** A bare no ("non", "pas vraiment", "jamais") — invites "Pourquoi pas ?" */
  | 'no'
  /** A few words with no reason given. */
  | 'short'
  /** A few words that already give a reason ("parce que…"). */
  | 'shortReasoned'
  /** A developed answer: move on. */
  | 'developed';

/** Word count at/above which an answer is treated as developed (UNVALIDATED; mirrors the exam's 12 on purpose, not by import). */
export const DEVELOPED_WORDS = 12;

const FILLERS = new Set(['euh', 'heu', 'hum', 'hmm', 'ben', 'bah', 'bon', 'alors', 'eh', 'ah', 'oh', 'madame', 'monsieur', 'donc']);

const YES_PHRASES = ['oui', 'ouais', 'si', 'bien sûr', 'bien sur', 'absolument', 'tout à fait', 'tout a fait', "d'accord", 'oui oui', 'oui bien sûr', 'beaucoup', 'oui beaucoup', 'toujours', 'souvent', 'un peu', 'oui un peu', 'peut-être', 'peut être'];
const NO_PHRASES = ['non', 'non non', 'pas vraiment', 'pas du tout', 'jamais', 'non jamais', 'pas trop', 'non pas vraiment', 'non pas du tout', 'pas beaucoup', 'rarement'];

const NOT_UNDERSTOOD = [
  /\bpardon\b/,
  /\bcomment\s*\?*$/,
  /\br[ée]p[ée]t/,
  /\bje (ne )?comprends? pas\b/,
  /\bj'ai pas compris\b/,
  /\bje n'ai pas compris\b/,
  /\bqu'est-ce que (ça|ca) veut dire\b/,
  /\bplus lentement\b/,
];

const DONT_KNOW = [/\bje (ne )?sais pas\b/, /\bj'sais pas\b/, /\bchais pas\b/, /\baucune id[ée]e\b/, /\bje n'en sais rien\b/];

const REASON = /\b(parce que|parce qu'|car|puisque|grâce à|grace a|à cause d|a cause d|comme (ça|ca)|c'est pour (ça|ca)|donc)\b/;

/** Lower-case, straight apostrophes, punctuation to spaces, collapsed. */
export function normalizeSpoken(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[.,!?;:«»"()…]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function contentWords(text: string): string[] {
  return normalizeSpoken(text)
    .split(' ')
    .filter((w) => w.length > 0 && !FILLERS.has(w));
}

export function classifyAnswer(text: string): AnswerKind {
  const norm = normalizeSpoken(text);
  const words = contentWords(text);
  if (words.length === 0) return 'silent';
  const core = words.join(' ');

  if (words.length <= 8 && NOT_UNDERSTOOD.some((re) => re.test(norm))) return 'notUnderstood';
  if (words.length <= 6 && DONT_KNOW.some((re) => re.test(norm))) return 'dontKnow';
  if (NO_PHRASES.includes(core)) return 'no';
  if (YES_PHRASES.includes(core)) return 'yes';

  const reasoned = REASON.test(norm);
  if (words.length < DEVELOPED_WORDS) return reasoned ? 'shortReasoned' : 'short';
  return 'developed';
}

/**
 * Words after which a speaker is almost never finished ("…et", "…parce que",
 * "…euh"). When the captions end on one, the listener waits longer before
 * taking the turn — the cheap, no-AI version of "semantic end-of-turn".
 */
const HOLDING_WORDS = new Set([
  'et', 'mais', 'ou', 'parce', 'que', "qu'", 'qui', 'donc', 'alors', 'car', 'puis', 'ensuite', 'aussi',
  'euh', 'heu', 'hum', 'ben', 'bah',
  'le', 'la', 'les', "l'", 'un', 'une', 'des', 'de', 'du', "d'", 'à', 'au', 'aux', 'avec', 'pour', 'en', 'dans', 'sur', 'chez',
  'je', "j'", 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles', 'mon', 'ma', 'mes', 'ton', 'ta', 'son', 'sa', 'ses', 'notre', 'leur',
  'très', 'plus', 'moins', 'trop', 'assez', 'beaucoup', "c'est", 'suis', 'ai', 'vais', 'est', 'sont', 'était',
]);

export function endsMidThought(text: string): boolean {
  const norm = normalizeSpoken(text);
  if (!norm) return false;
  const last = norm.split(' ').pop() ?? '';
  if (HOLDING_WORDS.has(last)) return true;
  // "…qu'" / "…j'" glued to nothing (caption cut mid-word).
  return /'$/.test(last);
}

/** A bare yes/no is complete the moment it is said — answer it fast. */
export function isClosedAnswer(text: string): boolean {
  const kind = classifyAnswer(text);
  return kind === 'yes' || kind === 'no' || kind === 'dontKnow' || kind === 'notUnderstood';
}
