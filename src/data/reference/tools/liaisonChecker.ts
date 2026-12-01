import type { LiaisonAnalysisResult, LiaisonMatch, LiaisonToken, LiaisonType } from './types';

export interface SampleLiaisonSentence {
  label: string;
  sentence: string;
}

export const SAMPLE_LIAISON_SENTENCES: readonly SampleLiaisonSentence[] = [
  {
    label: 'Determiners & pronouns',
    sentence: 'Les amis de mes enfants ont un petit appartement et un grand hôtel.',
  },
  {
    label: 'Aspirated h vs mute h',
    sentence: 'Les héros mangent des haricots avec leurs amis et des hiboux.',
  },
  {
    label: 'Time & numbers',
    sentence: 'Nous avons rendez-vous à deux heures ou neuf ans plus tard.',
  },
  {
    label: 'Fixed phrases & inversions',
    sentence: 'Tout à fait ! Est-il très utile de voyager en avion ?',
  },
] as const;

const VOWEL_START_RE = /^[aeiouyàâäéèêëîïôöùûüÿœæ]/i;
const MUTE_H_TEST_RE = /^h[aeiouyàâäéèêëîïôöùûüÿœæ]/i;

// Common French words starting with aspirated "h" (h aspiré) — liaisons before these are FORBIDDEN.
const ASPIRATED_H_WORDS = new Set([
  'haie',
  'haies',
  'haine',
  'haines',
  'hall',
  'halls',
  'halte',
  'hamac',
  'hamacs',
  'hamburger',
  'hamburgers',
  'hameau',
  'hanche',
  'hanches',
  'handicap',
  'handicaps',
  'handicapé',
  'handicapée',
  'handicapés',
  'handicapées',
  'hangar',
  'hangars',
  'hanter',
  'harassant',
  'harceler',
  'hardi',
  'hareng',
  'harengs',
  'haricot',
  'haricots',
  'harpe',
  'harpes',
  'hasard',
  'hasards',
  'hâte',
  'hausse',
  'haut',
  'haute',
  'hauts',
  'hautes',
  'hauteur',
  'hauteurs',
  'hérisson',
  'hérissons',
  'héron',
  'hérons',
  'héros',
  'hêtre',
  'hêtres',
  'heurter',
  'hibou',
  'hiboux',
  'hideux',
  'hideuse',
  'hiérarchie',
  'hockey',
  'hollandais',
  'hollandaise',
  'hollande',
  'homard',
  'homards',
  'hongrois',
  'hongroise',
  'honte',
  'honteux',
  'honteuse',
  'hoquet',
  'horde',
  'hordes',
  'hors',
  'hotte',
  'houle',
  'houx',
  'hublot',
  'hublots',
  'huer',
  'huit',
  'huitième',
  'hurler',
  'hutte',
  'huttes',
]);

const OBLIGATORY_DETERMINERS = new Set([
  'les',
  'des',
  'ces',
  'mes',
  'tes',
  'ses',
  'nos',
  'vos',
  'leurs',
  'un',
  'aucun',
  'tout',
  'tous',
  'quels',
  'quelles',
  'mon',
  'ton',
  'son',
  'deux',
  'trois',
  'six',
  'neuf',
  'dix',
  'vingt',
  'cent',
  'cents',
  'aux',
  'duquel',
  'desquels',
  'desquelles',
]);

const OBLIGATORY_PRONOUNS = new Set([
  'nous',
  'vous',
  'ils',
  'elles',
  'on',
  'en',
  'les',
  'mes',
  'tes',
  'ses',
  'nos',
  'vos',
  'leurs',
  'dont',
]);

const OBLIGATORY_ADVERBS_PREPS = new Set([
  'très',
  'plus',
  'bien',
  'trop',
  'tout',
  'en',
  'dans',
  'chez',
  'sans',
  'sous',
  'avant',
  'après',
  'quant',
]);

const PRE_NOMINAL_ADJECTIVES = new Set([
  'petit',
  'petits',
  'grand',
  'grands',
  'bon',
  'bons',
  'mauvais',
  'gros',
  'beaux',
  'nouveaux',
  'vieux',
  'faux',
  'long',
  'longs',
  'premier',
  'premiers',
  'dernier',
  'derniers',
  'jeunes',
  'autres',
  'quelques',
  'plusieurs',
  'certains',
  'certaines',
  'divers',
  'différents',
  'différentes',
]);

const INVERTED_PRONOUNS = new Set(['il', 'ils', 'elle', 'elles', 'on', 'en', 'y']);
const INVERTED_VERBS = new Set([
  'est',
  'sont',
  'ont',
  'peut',
  'doit',
  'veut',
  'vont',
  'dit',
  'fait',
  'faut',
  'vaut',
  'a',
  'avait',
  'était',
  'serait',
  'aurait',
]);

const OPTIONAL_ADVERBS_PREPS = new Set([
  'pendant',
  'depuis',
  'souvent',
  'vraiment',
  'beaucoup',
  'assez',
  'tellement',
  'jamais',
  'toujours',
  'parfois',
  'mais',
  'alors',
  'donc',
]);

const LINKING_CONSONANTS = new Set(['s', 'x', 'z', 'd', 't', 'n', 'r', 'p', 'g', 'f']);

function normalizeWord(w: string): string {
  return w.toLowerCase().trim();
}

function startsWithVowelOrMuteH(word: string): { eligible: boolean; aspiratedH: boolean } {
  const lower = normalizeWord(word);
  if (!lower) return { eligible: false, aspiratedH: false };

  // Strip elided prefix if someone wrote something unusual, though tokenizer splits on apostrophe
  if (ASPIRATED_H_WORDS.has(lower)) {
    return { eligible: true, aspiratedH: true };
  }
  if (MUTE_H_TEST_RE.test(lower)) {
    return { eligible: true, aspiratedH: false };
  }
  if (VOWEL_START_RE.test(lower)) {
    return { eligible: true, aspiratedH: false };
  }
  return { eligible: false, aspiratedH: false };
}

function getLiaisonSound(word1: string, word2: string): { sound: string; hint: string } | null {
  const w1 = normalizeWord(word1);
  const w2 = normalizeWord(word2);
  const lastChar = w1.slice(-1);

  if (!LINKING_CONSONANTS.has(lastChar)) return null;

  // Special case: 'f' only links as [v] in neuf ans / neuf heures / neuf hommes
  if (lastChar === 'f') {
    if (w1 === 'neuf' && (w2 === 'ans' || w2 === 'heures' || w2 === 'hommes' || w2 === 'autres')) {
      return { sound: '[v]', hint: 'final -f sounds like [v]' };
    }
    return null;
  }

  // 'r' only links in a few pre-nominal adjectives like premier, dernier, léger
  if (lastChar === 'r') {
    if (w1 === 'premier' || w1 === 'dernier' || w1 === 'léger') {
      return { sound: '[ʁ]', hint: 'final -r is pronounced [ʁ]' };
    }
    return null;
  }

  // 'g' only links as [k] in long / sang
  if (lastChar === 'g') {
    if (w1 === 'long' || w1 === 'sang') {
      return { sound: '[k]', hint: 'final -g sounds like [k]' };
    }
    return null;
  }

  // 'p' only links in trop / beaucoup
  if (lastChar === 'p') {
    if (w1 === 'trop' || w1 === 'beaucoup') {
      return { sound: '[p]', hint: 'final -p is pronounced [p]' };
    }
    return null;
  }

  if (lastChar === 's' || lastChar === 'x' || lastChar === 'z') {
    return { sound: '[z]', hint: `final -${lastChar} sounds like [z]` };
  }

  if (lastChar === 'd' || lastChar === 't') {
    return { sound: '[t]', hint: `final -${lastChar} sounds like [t]` };
  }

  if (lastChar === 'n') {
    // Only nasal-vowel + n words (un, mon, ton, son, en, on, bien, bon, aucun, rien)
    if (
      w1 === 'un' ||
      w1 === 'mon' ||
      w1 === 'ton' ||
      w1 === 'son' ||
      w1 === 'en' ||
      w1 === 'on' ||
      w1 === 'bien' ||
      w1 === 'bon' ||
      w1 === 'aucun' ||
      w1 === 'rien' ||
      w1 === 'ancien' ||
      w1 === 'moyen'
    ) {
      return { sound: '[n]', hint: 'final -n links as [n]' };
    }
    return null;
  }

  return null;
}

function classifyPair(
  rawW1: string,
  rawW2: string,
  separator: string,
): Omit<LiaisonMatch, 'id'> | null {
  const w1 = normalizeWord(rawW1);
  const w2 = normalizeWord(rawW2);

  // Apostrophe (elision) is not a liaison
  if (separator.includes("'") || separator.includes('’')) {
    return null;
  }

  const { eligible, aspiratedH } = startsWithVowelOrMuteH(w2);
  if (!eligible) return null;

  const soundInfo = getLiaisonSound(w1, w2);
  if (!soundInfo) return null;

  // Punctuation boundary (except hyphen in inversions/compounds)
  if (/[,.;:!?()«»"—–]/.test(separator)) {
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'forbidden',
      sound: '✕',
      phoneticHint: 'no liaison across punctuation',
      rule: 'Liaison is forbidden across a punctuation pause.',
    };
  }

  // Aspirated h
  if (aspiratedH) {
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'forbidden',
      sound: '✕',
      phoneticHint: `h aspiré in « ${rawW2} »`,
      rule: `« ${rawW2} » starts with an aspirated h (h aspiré), so liaison is forbidden.`,
    };
  }

  // After "et"
  if (w1 === 'et') {
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'forbidden',
      sound: '✕',
      phoneticHint: 'never link after "et"',
      rule: 'Liaison after the conjunction "et" is strictly forbidden in French.',
    };
  }

  // Before "onze" or "oui"
  if (w2 === 'onze' || w2 === 'oui') {
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'forbidden',
      sound: '✕',
      phoneticHint: `no liaison before « ${rawW2} »`,
      rule: `Liaison is forbidden before « ${rawW2} ».`,
    };
  }

  // Hyphenated inversion (est-il, peut-on, sont-ils)
  if (separator === '-' && INVERTED_VERBS.has(w1) && INVERTED_PRONOUNS.has(w2)) {
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'obligatory',
      sound: soundInfo.sound,
      phoneticHint: soundInfo.hint,
      rule: 'Verb + inverted subject pronoun requires an obligatory liaison.',
    };
  }

  // Hyphenated numbers (dix-huit, vingt-et-un)
  if (separator === '-' && (w1 === 'dix' || w1 === 'vingt' || w1 === 'quatre-vingt')) {
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'obligatory',
      sound: soundInfo.sound,
      phoneticHint: soundInfo.hint,
      rule: 'Compound numbers require an obligatory liaison.',
    };
  }

  // "quand" rules
  if (w1 === 'quand') {
    if (w2 === 'il' || w2 === 'elle' || w2 === 'on' || w2 === 'est-ce' || w2 === 'est') {
      return {
        word1: rawW1,
        word2: rawW2,
        type: 'obligatory',
        sound: '[t]',
        phoneticHint: 'final -d sounds like [t]',
        rule: '"Quand" links as [t] before il, elle, on, and est-ce que.',
      };
    }
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'forbidden',
      sound: '✕',
      phoneticHint: 'no liaison after "quand" here',
      rule: 'Outside fixed questions (quand il / quand est-ce), liaison after "quand" is avoided.',
    };
  }

  // "comment" rules
  if (w1 === 'comment') {
    if (w2 === 'allez-vous' || w2 === 'allez' || w2 === 'il' || w2 === 'elle') {
      return {
        word1: rawW1,
        word2: rawW2,
        type: 'obligatory',
        sound: '[t]',
        phoneticHint: 'final -t sounds like [t]',
        rule: '"Comment allez-vous" is a fixed expression with an obligatory [t] liaison.',
      };
    }
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'forbidden',
      sound: '✕',
      phoneticHint: 'no liaison after "comment"',
      rule: 'Liaison after interrogative "comment" is forbidden (except "comment allez-vous").',
    };
  }

  // Obligatory determiners
  if (OBLIGATORY_DETERMINERS.has(w1)) {
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'obligatory',
      sound: soundInfo.sound,
      phoneticHint: soundInfo.hint,
      rule: 'Determiner + following word (noun or adjective) always takes an obligatory liaison.',
    };
  }

  // Obligatory pronouns
  if (OBLIGATORY_PRONOUNS.has(w1)) {
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'obligatory',
      sound: soundInfo.sound,
      phoneticHint: soundInfo.hint,
      rule: 'Subject or object pronoun + verb/pronoun takes an obligatory liaison.',
    };
  }

  // Pre-nominal adjectives
  if (PRE_NOMINAL_ADJECTIVES.has(w1)) {
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'obligatory',
      sound: soundInfo.sound,
      phoneticHint: soundInfo.hint,
      rule: 'Pre-nominal adjective + noun takes an obligatory liaison.',
    };
  }

  // Short adverbs & prepositions
  if (OBLIGATORY_ADVERBS_PREPS.has(w1)) {
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'obligatory',
      sound: soundInfo.sound,
      phoneticHint: soundInfo.hint,
      rule: `Short adverb/preposition « ${rawW1} » links obligatorily with the next word.`,
    };
  }

  // Optional adverbs/prepositions
  if (OPTIONAL_ADVERBS_PREPS.has(w1)) {
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'optional',
      sound: soundInfo.sound,
      phoneticHint: soundInfo.hint,
      rule: `Multi-syllable adverb/conjunction « ${rawW1} » has an optional liaison (more common in careful speech).`,
    };
  }

  // Common verbs (est, sont, ont, suis, sommes, avez, avons, fait, faut, peut, veut, vont, allez)
  if (
    w1 === 'est' ||
    w1 === 'sont' ||
    w1 === 'ont' ||
    w1 === 'suis' ||
    w1 === 'sommes' ||
    w1 === 'êtes' ||
    w1 === 'avez' ||
    w1 === 'avons' ||
    w1 === 'fait' ||
    w1 === 'faut' ||
    w1 === 'peut' ||
    w1 === 'veut' ||
    w1 === 'vont' ||
    w1 === 'allez'
  ) {
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'optional',
      sound: soundInfo.sound,
      phoneticHint: soundInfo.hint,
      rule: 'Verb + following complement has an optional liaison (common in formal/careful French, often omitted in casual speech).',
    };
  }

  // Plural nouns/words ending in -s or -x
  if (w1.endsWith('s') || w1.endsWith('x')) {
    return {
      word1: rawW1,
      word2: rawW2,
      type: 'optional',
      sound: soundInfo.sound,
      phoneticHint: soundInfo.hint,
      rule: 'Plural noun + following adjective/verb has an optional liaison in careful speech.',
    };
  }

  // Singular nouns / other words ending in -t, -d, -n, etc.
  return {
    word1: rawW1,
    word2: rawW2,
    type: 'forbidden',
    sound: '✕',
    phoneticHint: 'no liaison after singular noun',
    rule: `Liaison after a singular noun or unrelated word like « ${rawW1} » is generally forbidden.`,
  };
}

export function analyzeLiaisons(sentence: string): LiaisonAnalysisResult {
  const rawTokens = sentence.match(/[A-Za-zÀ-ÖØ-öø-ÿœæŒÆ]+|[^A-Za-zÀ-ÖØ-öø-ÿœæŒÆ]+/g) ?? [];
  const tokens: LiaisonToken[] = rawTokens.map((t) => ({
    text: t,
    isWord: /^[A-Za-zÀ-ÖØ-öø-ÿœæŒÆ]+$/.test(t),
  }));

  const matches: LiaisonMatch[] = [];
  const counts: Record<LiaisonType, number> = {
    obligatory: 0,
    forbidden: 0,
    optional: 0,
  };

  for (let i = 0; i < tokens.length; i++) {
    if (!tokens[i].isWord) continue;

    // Look ahead for the next word token
    let sep = '';
    let nextWordIdx = -1;
    for (let j = i + 1; j < tokens.length; j++) {
      if (tokens[j].isWord) {
        nextWordIdx = j;
        break;
      }
      sep += tokens[j].text;
    }

    if (nextWordIdx === -1) break;

    const classification = classifyPair(tokens[i].text, tokens[nextWordIdx].text, sep);
    if (classification) {
      const match: LiaisonMatch = {
        id: `liaison-${i}-${nextWordIdx}`,
        ...classification,
      };
      tokens[i].liaisonAfter = match;
      matches.push(match);
      counts[match.type] += 1;
    }
  }

  return {
    sentence,
    tokens,
    matches,
    counts,
  };
}
