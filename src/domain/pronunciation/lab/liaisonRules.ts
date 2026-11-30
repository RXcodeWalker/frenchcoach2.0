/**
 * Pronunciation Lab — liaison rule tables (pure data + word classifiers).
 *
 * Feedback/teaching only, never a mark. A WRONG compulsory/forbidden marking is
 * worse than none, so every rule below is either quoted from a source or marked
 * `UNVALIDATED`, and anything not named stays SILENT (no arc): optional
 * liaisons (quand il, avec un ami, est/a + participe — register-dependent),
 * an adjective before its noun, a noun subject before its verb (both need a
 * part-of-speech tagger), oui, yeux, proper nouns, numbers.
 *
 * Sources (Office québécois de la langue française, Banque de dépannage
 * linguistique; pages read 2026-11-29, "Dernière mise à jour : 2024" unless
 * noted). OQLF is a Québec norm; every rule used here is also the textbook
 * metropolitan rule, but the Académie's "Questions de langue" (QDL046) is
 * the metropolitan cross-check and only states the general principle.
 *   OQLF-OBLIG  https://vitrinelinguistique.oqlf.gouv.qc.ca/index.php?id=23549
 *   OQLF-INTERD https://vitrinelinguistique.oqlf.gouv.qc.ca/index.php?id=23552
 *   OQLF-HASP   https://vitrinelinguistique.oqlf.gouv.qc.ca/22203/la-prononciation/prononciation-de-certaines-lettres/la-prononciation-du-h-aspire
 *   OQLF-HMUET  https://vitrinelinguistique.oqlf.gouv.qc.ca/23078/la-prononciation/prononciation-de-certaines-lettres/mots-commencant-par-un-h-muet
 *   OQLF-NOMBRE https://vitrinelinguistique.oqlf.gouv.qc.ca/25448/lorthographe/elision-et-apostrophe/elision-avec-un-nombre-ecrit-en-lettres (2019)
 *
 * Changing a table is a change to `__tests__/liaisonFixtures.ts` too.
 */

import { normalizeWord } from '../../examPronunciation/fairness';

export type LiaisonKind = 'compulsory' | 'forbidden';
export type LiaisonRuleId = 'C1' | 'C2' | 'C3' | 'F1' | 'F2' | 'F3' | 'F4';

export interface LiaisonRuleInfo {
  id: LiaisonRuleId;
  kind: LiaisonKind;
  /** One line, for the arc's accessible name and tests. */
  summary: string;
  /** What the rule rests on: a quoted source or the literal `UNVALIDATED …`. */
  source: string;
}

export const LIAISON_RULES: Readonly<Record<LiaisonRuleId, LiaisonRuleInfo>> = {
  C1: {
    id: 'C1', kind: 'compulsory', summary: 'determiner + noun',
    source:
      'OQLF-OBLIG, "Groupe nominal": liaison obligatoire between the determiner ("défini, indéfini, possessif, numéral, interrogatif, exclamatif, etc.") and the noun — les amis, mes amis [z], un intérêt [n], deux heures [z]. ' +
      'trois/six/dix are claimed as "numéral" determiners (only "deux heures" is printed): UNVALIDATED beyond the category name.',
  },
  C2: {
    id: 'C2', kind: 'compulsory', summary: 'pronoun + verb',
    source:
      'OQLF-OBLIG, "Pronom personnel + verbe": "On doit faire la liaison entre un pronom personnel (sujet ou complément) et le verbe" — nous avons [z], on apercevait [n], il vous a [z], j\'en ai [n]; and between pronouns that follow each other (nous en prendrons, tout y est). ' +
      'ils/elles are not named but are personal subject pronouns (same category).',
  },
  C3: {
    id: 'C3', kind: 'compulsory', summary: 'one-syllable preposition or adverb',
    source:
      'OQLF-OBLIG: "la plupart des prépositions ne comportant qu\'une seule syllabe" — dans une heure, sans objectif, chez eux, sous une table [z]; and one-syllable adverbs — très honnête [z]. Not hors/vers (F4).',
  },
  F1: {
    id: 'F1', kind: 'forbidden', summary: 'after et',
    source: 'OQLF-INTERD: "La liaison est interdite après la conjonction et." — un garçon et une fille; économiser et investir.',
  },
  F2: {
    id: 'F2', kind: 'forbidden', summary: 'before h aspiré',
    source:
      'OQLF-INTERD / OQLF-HASP: "La présence du h aspiré en début de mot interdit la liaison avec le mot précédent" — ces hamacs, vous hurlez, les hublots. Words: the page\'s "principaux mots" list only (H_ASPIRE below).',
  },
  F3: {
    id: 'F3', kind: 'forbidden', summary: 'before onze',
    source: 'OQLF-NOMBRE: "On ne fait pas non plus l\'élision ni la liaison devant onze." OQLF-INTERD: "En principe, on ne fait pas la liaison devant les numéraux" — lorsqu\'il avait onze ans; les onzième et douzième étages.',
  },
  F4: {
    id: 'F4', kind: 'forbidden', summary: 'after hors / vers',
    source: 'OQLF-OBLIG, exception to the one-syllable-preposition rule: the liaison is forbidden with "certaines prépositions monosyllabiques, comme hors et vers".',
  },
};

/** Words the learner may link FROM, with the linking consonant, by rule. */
export const COMPULSORY_TRIGGERS: Readonly<Record<'C1' | 'C2' | 'C3', Readonly<Record<string, string>>>> = {
  C1: {
    les: 'z', des: 'z', ces: 'z', mes: 'z', tes: 'z', ses: 'z', nos: 'z', vos: 'z', leurs: 'z', aux: 'z',
    un: 'n', mon: 'n', ton: 'n', son: 'n', deux: 'z', trois: 'z', six: 'z', dix: 'z',
  },
  C2: { nous: 'z', vous: 'z', ils: 'z', elles: 'z', on: 'n', en: 'n' },
  // moins is NOT here: OQLF prints "moins aimable", but moins also heads "au moins un", "moins il y a", "moins est" — it needs a part-of-speech tag.
  C3: { dans: 'z', sans: 'z', chez: 'z', sous: 'z', très: 'z' },
};

/** Every word a liaison may leave, for the rules that need "could this word have linked". */
export const LIAISON_TRIGGERS: Readonly<Record<string, string>> = {
  ...COMPULSORY_TRIGGERS.C1,
  ...COMPULSORY_TRIGGERS.C2,
  ...COMPULSORY_TRIGGERS.C3,
};

/**
 * Words that are also nouns or pronouns on their own ("le son est fort", "les
 * deux ont"), where the liaison does NOT happen (OQLF-INTERD: "après un nom
 * singulier"). Claimed only when the word before is not a determiner/article
 * that would make it a noun, and the word after is not a bare verb form.
 */
export const NOUNABLE_TRIGGERS: ReadonlySet<string> = new Set(['un', 'mon', 'ton', 'son', 'deux', 'trois', 'six', 'dix']);
export const NOUN_MAKING_PREVIOUS: ReadonlySet<string> = new Set([
  'le', 'la', 'les', 'ce', 'cet', 'cette', 'ces', 'tous', 'toutes', 'mes', 'tes', 'ses', 'nos', 'vos', 'leurs',
  'notre', 'votre', 'leur', 'au', 'du', 'des',
]);
/** Forms of être/avoir/aller (and à) that follow a noun- or pronoun-use of the trigger ("le son est", "un à Paris"). */
export const VERBAL_NEXT: ReadonlySet<string> = new Set([
  'est', 'es', 'êtes', 'était', 'étaient', 'étais', 'a', 'as', 'ai', 'ont', 'avait', 'avaient', 'avais',
  'aura', 'auront', 'aurait', 'ira', 'iront', 'irait', 'à',
]);

/** Next words that are never the noun/verb a trigger links into (et is F1's: a link INTO et is not taught). */
export const NON_LINKING_NEXT: ReadonlySet<string> = new Set(['et', 'ou', 'aussi']);

/** A stressed pronoun after one of these ("pour nous", "c'est vous") does not link: not pronoun + verb. */
export const STRESSED_PRONOUN_PREVIOUS: ReadonlySet<string> = new Set([
  'à', 'de', 'pour', 'avec', 'chez', 'sans', 'sous', 'sur', 'par', 'entre', 'vers', 'contre', 'dans',
  'après', 'avant', 'devant', 'selon', "c'est",
]);

export const F4_TRIGGERS: ReadonlySet<string> = new Set(['hors', 'vers']);

const verbForms = (stem: string): string[] =>
  ['er', 'e', 'es', 'ent', 'ons', 'ez', 'é', 'ée', 'és', 'ées', 'ais', 'ait', 'aient', 'ions', 'iez', 'erai', 'eras', 'era', 'erons', 'erez', 'eront', 'erait', 'eraient', 'ant', 'a', 'as']
    .map((end) => stem + end);
const nounForms = (word: string): string[] => [word, `${word}s`, `${word}x`, `${word}e`, `${word}es`];

/**
 * h aspiré. The 75 headwords of the OQLF page's "principaux mots" list
 * (OQLF-HASP) — "dont plusieurs comportent des dérivés": a derivative is NOT
 * claimed (silence), only the headword with plain noun/adjective endings or,
 * for a regular -er verb, its conjugated forms. héroïne is NOT here ("héros
 * (mais non héroïne)"). Capitalised forms (Hollande) are proper nouns: silent.
 */
const H_ASPIRE_NOUNS = [
  'hache', 'hagard', 'haie', 'haillon', 'haine', 'hall', 'halo', 'halte', 'hamac', 'hamburger', 'hameau', 'hampe',
  'hamster', 'hanche', 'handicap', 'hangar', 'hardi', 'harem', 'hareng', 'harfang', 'hargne', 'haricot', 'harnais',
  'harpe', 'hasard', 'hâte', 'hausse', 'haut', 'havre', 'hernie', 'héron', 'héros', 'hêtre', 'hibou', 'hic', 'hideur',
  'hiérarchie', 'hippie', 'hockey', 'homard', 'honte', 'hoquet', 'horde', 'hors', 'hotte', 'houblon', 'houle',
  'housse', 'huard', 'hublot', 'huche', 'huit', 'huron', 'husky', 'hutte',
];
/** Regular -er verbs of the list (stem + endings); haïr, hennir, harceler are irregular: infinitive only. */
const H_ASPIRE_ER_VERBS = ['hant', 'happ', 'heurt', 'hiss', 'hoch', 'hu', 'hum', 'hurl'];
export const H_ASPIRE: ReadonlySet<string> = new Set([
  ...H_ASPIRE_NOUNS.flatMap(nounForms),
  'huitième', 'huitièmes',
  ...H_ASPIRE_ER_VERBS.flatMap(verbForms),
  // hérisser: infinitive only — its 1st-person plural "hérissons" is also the noun (plural of hérisson, not on the list).
  'haïr', 'hennir', 'harceler', 'hérisser',
]);

/**
 * h muet (liaison and elision happen). OQLF-HMUET prints examples, not a list:
 * hameçon, très habile, très honnête (liaisons obligatoires page), nous habitons, humilité, quart d'heure, je m'habitue, ton
 * haleine, héroïne, histoire. Those are the sourced rows. The second group is
 * ordinary dictionary headwords added so common sentences are covered —
 * UNVALIDATED: not read from a cited list in this repo; check before widening.
 * Any other h-word is neither list: silent.
 */
const H_MUET_SOURCED = [
  'hameçon', 'hameçons', 'honnête', 'honnêtes', 'habile', 'habiles', 'habilement', 'humilité', 'heure', 'heures', 'haleine', 'héroïne', 'héroïnes',
  'histoire', 'histoires',
  'habiter', 'habite', 'habites', 'habitent', 'habitons', 'habitez', 'habité', 'habitée', 'habités', 'habitées',
  'habitue', 'habitues', 'habitant', 'habitants', 'habitante', 'habitantes',
];
const H_MUET_UNVALIDATED = [
  'humeur', 'humeurs', 'horaire', 'horaires', 'heureux', 'heureuse', 'heureuses', 'heureusement', 'habitat', 'habitats',
  'habitation', 'habitations', 'hirondelle', 'hirondelles', 'hormone', 'hormones', 'hologramme', 'hologrammes',
  'hébergement', 'hébergements', 'huître', 'huîtres', 'homologue', 'homologues', 'humour', 'humide', 'humides', 'hôtesse', 'hôtesses',
  'homme', 'hommes', 'hôtel', 'hôtels', 'hôpital', 'hôpitaux', 'hiver', 'hivers', 'habit', 'habits', 'habitude', 'habitudes',
  'herbe', 'herbes', 'huile', 'huiles', 'humain', 'humaine', 'humains', 'humaines', 'hôte', 'hôtes', 'honneur', 'honneurs',
  'horloge', 'horloges', 'hypothèse', 'hypothèses',
];
export const H_MUET: ReadonlySet<string> = new Set([...H_MUET_SOURCED, ...H_MUET_UNVALIDATED]);

export type NextWordKind = 'vowel' | 'h-muet' | 'h-aspire' | 'onze' | 'unknown';

const VOWEL_START = /^[aeiouàâäéèêëîïôöùûüœæ]/;
/** ou + vowel (oui, ouais, ouest, ouate) starts with [w]: no liaison, and not claimed either way (OQLF-INTERD: "certains noms … [w]"). */
const W_START = /^ou[aeiéèêïô]/;

/**
 * How a following word begins, for liaison. `unknown` = anything not claimed
 * either way: an h-word on neither list, y- and w-initial words, a consonant.
 * `y` itself is handled by the caller (pronoun y after a pronoun only).
 */
export function nextWordKind(raw: string): NextWordKind {
  const w = normalizeWord(raw);
  if (!w || /[^\p{L}'-]/u.test(w)) return 'unknown';
  if (w === 'onze' || w === 'onzième' || w === 'onzièmes') return 'onze';
  if (H_ASPIRE.has(w)) return 'h-aspire';
  if (H_MUET.has(w)) return 'h-muet';
  if (w[0] === 'h' || W_START.test(w) || w === 'oui' || w === 'ouais') return 'unknown';
  return VOWEL_START.test(w) ? 'vowel' : 'unknown';
}

/**
 * Whether `next` COULD be linked into — the permissive test the phoneme
 * aligner wants (it keeps both readings, so an extra option only costs a
 * variant). NOT the teaching test: `liaisonSpans` is strict.
 */
export function startsWithVowelSound(raw: string): boolean {
  const w = normalizeWord(raw);
  if (!w || w === 'oui' || w === 'ouais') return false;
  const kind = nextWordKind(w);
  if (kind === 'h-aspire' || kind === 'onze') return false;
  return VOWEL_START.test(w) || (w[0] === 'h' && !H_ASPIRE.has(w));
}
