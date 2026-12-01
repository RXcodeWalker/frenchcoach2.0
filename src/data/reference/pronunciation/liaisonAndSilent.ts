import type { LiaisonRuleEntry } from './types';

export const LIAISON_SILENT_RULES: LiaisonRuleEntry[] = [
  {
    id: 'obligatory-determiner',
    title: 'Determiners, pronouns & numbers before a vowel',
    kind: 'obligatory',
    badge: 'Obligatory liaison',
    summary:
      'Always link a determiner, subject pronoun, or small number to a following word that begins with a vowel or mute h. Written -s and -x link as /z/, -n links as /n/, and -t links as /t/.',
    soundHint: '-s/-x → /z/ · -n → /n/ · -t → /t/',
    linkedSoundSlug: 'z',
    examples: [
      {
        fr: 'les amis',
        ipa: '/lez‿ami/',
        en: 'the friends',
        note: 'Silent plural -s awakens as voiced /z/.',
      },
      {
        fr: 'nous avons',
        ipa: '/nuz‿avɔ̃/',
        en: 'we have',
        note: 'Pronoun -s links to the verb as /z/.',
      },
      {
        fr: 'un hôtel',
        ipa: '/œ̃n‿otɛl/',
        en: 'a hotel',
        note: 'Mute h lets "un" link cleanly with /n/.',
      },
      {
        fr: 'deux heures',
        ipa: '/døz‿œʁ/',
        en: 'two o’clock / two hours',
        note: 'Number -x links as voiced /z/.',
      },
    ],
  },
  {
    id: 'obligatory-adjective-noun',
    title: 'Short adjectives before a noun & fixed phrases',
    kind: 'obligatory',
    badge: 'Obligatory liaison',
    summary:
      'Short adjectives placed before a noun always link. Watch the sound shifts: final -d becomes /t/ ("grand ami"), and in "neuf ans / neuf heures", -f becomes /v/.',
    soundHint: '-d → /t/ · neuf → /v/',
    linkedSoundSlug: 't',
    examples: [
      {
        fr: 'petit ami',
        ipa: '/pətit‿ami/',
        en: 'boyfriend / little friend',
        note: 'Adjective -t links cleanly as /t/.',
      },
      {
        fr: 'grand arbre',
        ipa: '/ɡʁɑ̃t‿aʁbʁ/',
        en: 'tall tree',
        note: 'Written -d unvoices to /t/ in liaison.',
      },
      {
        fr: 'neuf ans',
        ipa: '/nœv‿ɑ̃/',
        en: 'nine years',
        note: 'Final -f voices to /v/ before "ans" and "heures".',
      },
      {
        fr: 'c’est un',
        ipa: '/sɛt‿œ̃/',
        en: 'it is a',
        note: '"Est" links to the article with /t/.',
      },
    ],
  },
  {
    id: 'forbidden-et-and-singular',
    title: 'Never link after "et", singular nouns, or before aspirated h',
    kind: 'forbidden',
    badge: 'Forbidden liaison',
    summary:
      'Linking in the wrong place sounds unnatural or changes meaning. Never make liaison after the conjunction "et" (and), after a singular noun, or before an aspirated h (h aspiré).',
    soundHint: 'Pause cleanly — do NOT link',
    linkedSoundSlug: 'e-closed',
    examples: [
      {
        fr: 'et un café',
        ipa: '/e | œ̃ kafe/',
        en: 'and a coffee',
        note: 'The -t of "et" is NEVER pronounced, even before a vowel.',
      },
      {
        fr: 'les haricots',
        ipa: '/le | aʁiko/',
        en: 'the beans',
        note: 'Aspirated h blocks liaison and elision — never /lez‿aʁiko/.',
      },
      {
        fr: 'un chat orange',
        ipa: '/œ̃ ʃa | oʁɑ̃ʒ/',
        en: 'an orange cat',
        note: 'Never link a singular noun to the following adjective.',
      },
    ],
  },
  {
    id: 'silent-final-careful',
    title: 'Final consonants: silent by default vs CaReFuL',
    kind: 'silent-final',
    badge: 'Silent letters',
    summary:
      'Most final consonants (-d, -p, -s, -t, -x, -z) are silent unless followed by an -e or in liaison. The consonants C, R, F, L ("CaReFuL") are usually pronounced—except -er verb infinitives (/e/).',
    soundHint: 'C · R · F · L usually sounded',
    linkedSoundSlug: 'r',
    examples: [
      {
        fr: 'beaucoup',
        ipa: '/boku/',
        en: 'a lot',
        note: 'Final -p is silent.',
      },
      {
        fr: 'petit / petite',
        ipa: '/pəti/ · /pətit/',
        en: 'small (m. / f.)',
        note: 'Silent -t in masculine; final -e makes /t/ audible in feminine.',
      },
      {
        fr: 'avec / hôtel / sportif',
        ipa: '/avɛk/ · /otɛl/ · /spɔʁtif/',
        en: 'with / hotel / sporty',
        note: 'Final c, l, f (from CaReFuL) are clearly pronounced.',
      },
      {
        fr: 'ils parlent',
        ipa: '/il paʁl/',
        en: 'they speak',
        note: 'Verb ending -ent is completely silent—never say /ɑ̃/.',
      },
    ],
  },
  {
    id: 'silent-h-pairs',
    title: 'Mute h (h muet) vs aspirated h (h aspiré)',
    kind: 'silent-h',
    badge: 'Silent h',
    summary:
      'Neither type of French "h" is ever breathed like English /h/. The difference is how the previous word behaves: mute h acts like a vowel (allowing l’ and liaison), while aspirated h acts like a consonant.',
    soundHint: 'Both are silent — check l’ vs le/la',
    linkedSoundSlug: 'schwa',
    examples: [
      {
        fr: 'l’hôtel / les hôtels',
        ipa: '/lotɛl/ · /lez‿otɛl/',
        en: 'the hotel / the hotels',
        note: 'Mute h: elides "le" to "l’" and takes /z/ liaison.',
      },
      {
        fr: 'l’heure / une heure',
        ipa: '/lœʁ/ · /yn‿œʁ/',
        en: 'the hour / an hour',
        note: 'Mute h: flows straight from the preceding consonant.',
      },
      {
        fr: 'le hasard / les héros',
        ipa: '/lə azaʁ/ · /le eʁo/',
        en: 'chance / the heroes',
        note: 'Aspirated h: keeps "le/les" separate with no /z/ link.',
      },
    ],
  },
];
