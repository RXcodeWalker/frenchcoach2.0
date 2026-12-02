import type {
  AuxiliaryVerb,
  ConjugatedForm,
  FormSegment,
  PeriphrasticSummary,
  TenseConjugation,
  TenseExample,
  TenseKey,
  VerbCategory,
  VerbDrillQuestion,
  VerbEntry,
} from './types';
import { TENSE_META } from './types';

export type SixForms = readonly [string, string, string, string, string, string];
export type ThreeForms = readonly [string, string, string];

export interface VerbSpec {
  slug: string;
  infinitive: string;
  /** Infinitive without reflexive pronoun, e.g. "lever" for "se lever". */
  baseInfinitive?: string;
  english: string;
  category: VerbCategory;
  frequencyRank: number;
  auxiliary: AuxiliaryVerb;
  pastParticiple: string;
  isIrregularPP?: boolean;
  presentParticiple: string;
  impersonal?: boolean;
  reflexive?: boolean;
  aspiratedH?: boolean;
  patternNote: string;
  relatedSlugs: readonly string[];

  /** Present: 'er' | 'ir' | 're' for 100% regular, or explicit 6 forms (or 1 form if impersonal). */
  present: 'er' | 'ir' | 're' | SixForms | readonly [string];
  /** Imparfait stem (defaults to nous present minus -ons, or explicit for être / impersonal). */
  imparfaitStem?: string;
  /** Optional explicit 6 imparfait forms (e.g. for -ger / -cer spelling changes). */
  imparfaitForms?: SixForms;
  /** Futur simple stem (defaults to regular future stem; explicit for irregulars / stem-changers). */
  futurStem?: string;
  /** Conditionnel stem (defaults to futurStem). */
  conditionnelStem?: string;
  /** Imperative forms [tu, nous, vous] or null if impersonal/no imperative. */
  imperatif?: ThreeForms | null;
  /** Subjonctif présent: 6 explicit forms, or 1 form if impersonal, or derived automatically if omitted. */
  subjonctif?: SixForms | readonly [string];

  examples: Record<TenseKey | 'futur_proche' | 'passe_recent', TenseExample>;
}

const PRONOUN_LABELS: SixForms = [
  'je',
  'tu',
  'il / elle / on',
  'nous',
  'vous',
  'ils / elles',
];

const PRONOUN_SPOKEN: SixForms = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];

const SUBJ_LABELS: SixForms = [
  'que je',
  'que tu',
  "qu'il / qu'elle",
  'que nous',
  'que vous',
  "qu'ils / qu'elles",
];

const SUBJ_SPOKEN: SixForms = [
  'que je',
  'que tu',
  "qu'il",
  'que nous',
  'que vous',
  "qu'ils",
];

const REFL_PRONOUNS: SixForms = ['me', 'te', 'se', 'nous', 'vous', 'se'];

const ENDINGS_ER: SixForms = ['e', 'es', 'e', 'ons', 'ez', 'ent'];
const ENDINGS_IR: SixForms = ['is', 'is', 'it', 'issons', 'issez', 'issent'];
const ENDINGS_RE: SixForms = ['s', 's', '', 'ons', 'ez', 'ent'];
const ENDINGS_IMPARFAIT: SixForms = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'];
const ENDINGS_FUTUR: SixForms = ['ai', 'as', 'a', 'ons', 'ez', 'ont'];
const ENDINGS_SUBJ: SixForms = ['e', 'es', 'e', 'ions', 'iez', 'ent'];

const AVOIR_PRES: SixForms = ['ai', 'as', 'a', 'avons', 'avez', 'ont'];
const ETRE_PRES: SixForms = ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'];
const ALLER_PRES: SixForms = ['vais', 'vas', 'va', 'allons', 'allez', 'vont'];
const VENIR_PRES: SixForms = ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'];

const VOWEL_OR_MUTE_H = /^[aeiouyàâäéèêëîïôöùûüœh]/i;

function startsWithElidableSound(word: string, aspiratedH = false): boolean {
  if (!word) return false;
  if (aspiratedH && word.toLowerCase().startsWith('h')) return false;
  return VOWEL_OR_MUTE_H.test(word);
}

function elideReflexive(pronoun: string, nextWord: string, aspiratedH = false): { text: string; elided: boolean } {
  if ((pronoun === 'me' || pronoun === 'te' || pronoun === 'se') && startsWithElidableSound(nextWord, aspiratedH)) {
    return { text: `${pronoun[0]}'`, elided: true };
  }
  return { text: pronoun, elided: false };
}

function elideSubjectPronoun(
  label: string,
  spokenBase: string,
  nextWord: string,
  aspiratedH = false,
): { pronoun: string; spokenPronoun: string; elided: boolean } {
  if (label === 'je' && startsWithElidableSound(nextWord, aspiratedH)) {
    return { pronoun: "j'", spokenPronoun: "j'", elided: true };
  }
  if (label === 'que je' && startsWithElidableSound(nextWord, aspiratedH)) {
    return { pronoun: "que j'", spokenPronoun: "que j'", elided: true };
  }
  return { pronoun: label, spokenPronoun: spokenBase, elided: false };
}

function segmentSimpleForm(
  form: string,
  expectedStem: string,
  expectedEnding: string,
): { segments: FormSegment[]; isIrregular: boolean } {
  if (form === expectedStem + expectedEnding) {
    const segments: FormSegment[] = [];
    if (expectedStem) segments.push({ text: expectedStem, role: 'stem' });
    if (expectedEnding) segments.push({ text: expectedEnding, role: 'ending' });
    return { segments, isIrregular: false };
  }
  if (expectedEnding && form.endsWith(expectedEnding) && form.length > expectedEnding.length) {
    const actualStem = form.slice(0, form.length - expectedEnding.length);
    return {
      segments: [
        { text: actualStem, role: actualStem === expectedStem ? 'stem' : 'irregular' },
        { text: expectedEnding, role: 'ending' },
      ],
      isIrregular: actualStem !== expectedStem,
    };
  }
  if (expectedStem && form.startsWith(expectedStem) && form.length >= expectedStem.length) {
    const actualEnding = form.slice(expectedStem.length);
    const segments: FormSegment[] = [{ text: expectedStem, role: 'stem' }];
    if (actualEnding) segments.push({ text: actualEnding, role: 'irregular' });
    return { segments, isIrregular: true };
  }
  return { segments: [{ text: form, role: 'irregular' }], isIrregular: true };
}

function getBaseInfinitive(spec: VerbSpec): string {
  if (spec.baseInfinitive) return spec.baseInfinitive;
  if (spec.infinitive.startsWith('se ')) return spec.infinitive.slice(3);
  if (spec.infinitive.startsWith("s'")) return spec.infinitive.slice(2);
  return spec.infinitive;
}

function getBaseStem(baseInf: string): string {
  if (baseInf.endsWith('er') || baseInf.endsWith('ir') || baseInf.endsWith('re')) {
    return baseInf.slice(0, -2);
  }
  if (baseInf.endsWith('oir')) return baseInf.slice(0, -3);
  return baseInf;
}

function getDefaultFuturStem(baseInf: string): string {
  if (baseInf.endsWith('re')) return baseInf.slice(0, -1);
  return baseInf;
}

function buildSimpleForm(opts: {
  label: string;
  spokenBase: string;
  verb: string;
  expectedStem: string;
  expectedEnding: string;
  reflexivePronoun?: string;
  aspiratedH?: boolean;
}): ConjugatedForm {
  const { label, spokenBase, verb, expectedStem, expectedEnding, reflexivePronoun, aspiratedH } = opts;
  const { segments: coreSegments, isIrregular } = segmentSimpleForm(verb, expectedStem, expectedEnding);

  if (reflexivePronoun) {
    const refl = elideReflexive(reflexivePronoun, verb, aspiratedH);
    const segments: FormSegment[] = [
      { text: refl.elided ? refl.text : `${refl.text} `, role: 'reflexive' },
      ...coreSegments,
    ];
    const verbText = segments.map((s) => s.text).join('');
    return {
      pronoun: label,
      elided: false,
      verbText,
      display: `${label} ${verbText}`,
      spoken: `${spokenBase} ${verbText}`,
      segments,
      isIrregular,
    };
  }

  const subj = elideSubjectPronoun(label, spokenBase, verb, aspiratedH);
  const verbText = coreSegments.map((s) => s.text).join('');
  return {
    pronoun: subj.pronoun,
    elided: subj.elided,
    verbText,
    display: subj.elided ? `${subj.pronoun}${verbText}` : `${subj.pronoun} ${verbText}`,
    spoken: subj.elided ? `${subj.spokenPronoun}${verbText}` : `${subj.spokenPronoun} ${verbText}`,
    segments: coreSegments,
    isIrregular,
  };
}

function resolvePresentForms(spec: VerbSpec, baseInf: string): { forms: string[]; expectedEndings: SixForms } {
  const baseStem = getBaseStem(baseInf);
  if (spec.present === 'er') {
    return {
      forms: ENDINGS_ER.map((e) => `${baseStem}${e}`),
      expectedEndings: ENDINGS_ER,
    };
  }
  if (spec.present === 'ir') {
    return {
      forms: ENDINGS_IR.map((e) => `${baseStem}${e}`),
      expectedEndings: ENDINGS_IR,
    };
  }
  if (spec.present === 're') {
    return {
      forms: ENDINGS_RE.map((e) => `${baseStem}${e}`),
      expectedEndings: ENDINGS_RE,
    };
  }
  const expectedEndings = baseInf.endsWith('er')
    ? ENDINGS_ER
    : baseInf.endsWith('ir') && spec.category === 'regular-ir'
      ? ENDINGS_IR
      : ENDINGS_RE;
  return { forms: [...spec.present], expectedEndings };
}

function buildPasseCompose(spec: VerbSpec): ConjugatedForm[] {
  const auxList = spec.auxiliary === 'être' ? ETRE_PRES : AVOIR_PRES;
  const pp = spec.pastParticiple;
  const ppRole: FormSegment['role'] = spec.isIrregularPP ? 'irregular' : 'stem';

  const makeEntry = (idx: number): ConjugatedForm => {
    const aux = auxList[idx];
    const agreementSuffix =
      spec.auxiliary === 'être' && !spec.impersonal
        ? idx <= 2
          ? '(e)'
          : idx === 4
            ? '(e)(s)'
            : '(e)s'
        : '';
    const ppDisplay = `${pp}${agreementSuffix}`;
    const ppSpoken = spec.auxiliary === 'être' && !spec.impersonal && idx >= 3 ? `${pp}s` : pp;

    if (spec.reflexive) {
      const refl = elideReflexive(REFL_PRONOUNS[idx], aux, false);
      const segments: FormSegment[] = [
        { text: refl.elided ? refl.text : `${refl.text} `, role: 'reflexive' },
        { text: `${aux} `, role: 'aux' },
        { text: ppDisplay, role: ppRole },
      ];
      const verbText = segments.map((s) => s.text).join('');
      const spokenRefl = refl.elided ? refl.text : `${refl.text} `;
      return {
        pronoun: PRONOUN_LABELS[idx],
        elided: false,
        verbText,
        display: `${PRONOUN_LABELS[idx]} ${verbText}`,
        spoken: `${PRONOUN_SPOKEN[idx]} ${spokenRefl}${aux} ${ppSpoken}`,
        segments,
        isIrregular: Boolean(spec.isIrregularPP),
      };
    }

    const subj = elideSubjectPronoun(PRONOUN_LABELS[idx], PRONOUN_SPOKEN[idx], aux, false);
    const segments: FormSegment[] = [
      { text: `${aux} `, role: 'aux' },
      { text: ppDisplay, role: ppRole },
    ];
    const verbText = segments.map((s) => s.text).join('');
    return {
      pronoun: subj.pronoun,
      elided: subj.elided,
      verbText,
      display: subj.elided ? `${subj.pronoun}${verbText}` : `${subj.pronoun} ${verbText}`,
      spoken: subj.elided
        ? `${subj.spokenPronoun}${aux} ${ppSpoken}`
        : `${subj.spokenPronoun} ${aux} ${ppSpoken}`,
      segments,
      isIrregular: Boolean(spec.isIrregularPP),
    };
  };

  if (spec.impersonal) {
    return [makeEntry(2)];
  }
  return [0, 1, 2, 3, 4, 5].map(makeEntry);
}

function buildImperatif(spec: VerbSpec, presentForms: string[], baseStem: string, baseInf: string): TenseConjugation {
  if (spec.impersonal || spec.imperatif === null) {
    return {
      forms: [],
      example: spec.examples.imperatif,
      note: spec.impersonal
        ? `${spec.infinitive} is an impersonal verb and has no imperative forms.`
        : `${spec.infinitive} is rarely used in the imperative in modern French.`,
    };
  }

  let tuForm: string;
  let nousForm: string;
  let vousForm: string;

  if (spec.imperatif) {
    [tuForm, nousForm, vousForm] = spec.imperatif;
  } else {
    tuForm = presentForms[1];
    // Regular -er verbs (and aller / ouvrir / offrir / couvrir / cueillir / souffrir) drop final -s in tu imperative
    if (
      (baseInf.endsWith('er') ||
        baseInf === 'ouvrir' ||
        baseInf === 'offrir' ||
        baseInf === 'couvrir' ||
        baseInf === 'découvrir' ||
        baseInf === 'souffrir' ||
        baseInf === 'cueillir') &&
      tuForm.endsWith('s')
    ) {
      tuForm = tuForm.slice(0, -1);
    }
    nousForm = presentForms[3];
    vousForm = presentForms[4];
  }

  const rawForms = [
    { pronoun: 'tu', verb: tuForm, refl: 'toi', expectedEnding: baseInf.endsWith('er') ? 'e' : 's' },
    { pronoun: 'nous', verb: nousForm, refl: 'nous', expectedEnding: 'ons' },
    { pronoun: 'vous', verb: vousForm, refl: 'vous', expectedEnding: 'ez' },
  ];

  const forms: ConjugatedForm[] = rawForms.map(({ pronoun, verb, refl, expectedEnding }) => {
    const { segments: core, isIrregular } = segmentSimpleForm(verb, baseStem, expectedEnding);
    if (spec.reflexive) {
      const segments: FormSegment[] = [...core, { text: `-${refl}`, role: 'reflexive' }];
      const verbText = `${verb}-${refl}`;
      return {
        pronoun,
        elided: false,
        verbText,
        display: verbText,
        spoken: verbText,
        segments,
        isIrregular,
      };
    }
    return {
      pronoun,
      elided: false,
      verbText: verb,
      display: verb,
      spoken: verb,
      segments: core,
      isIrregular,
    };
  });

  return {
    forms,
    example: spec.examples.imperatif,
  };
}

function buildPeriphrastic(
  spec: VerbSpec,
  baseInf: string,
  mode: 'futur_proche' | 'passe_recent',
): PeriphrasticSummary {
  const auxForms = mode === 'futur_proche' ? ALLER_PRES : VENIR_PRES;
  const connector = mode === 'futur_proche' ? '' : startsWithElidableSound(baseInf, spec.aspiratedH) ? "d'" : 'de ';
  const indices = spec.impersonal ? [2] : [0, 1, 2, 3, 4, 5];

  const forms = indices.map((idx) => {
    const aux = auxForms[idx];
    const refl = spec.reflexive
      ? elideReflexive(REFL_PRONOUNS[idx], baseInf, spec.aspiratedH)
      : null;
    const infPart = refl ? `${refl.elided ? refl.text : `${refl.text} `}${baseInf}` : baseInf;
    const prefix = mode === 'futur_proche' ? `${aux} ` : `${aux} ${refl ? (REFL_PRONOUNS[idx] === 'me' || REFL_PRONOUNS[idx] === 'te' || REFL_PRONOUNS[idx] === 'se' ? 'de ' : 'de ') : connector}`;
    const phrase =
      mode === 'futur_proche'
        ? `${aux} ${infPart}`
        : spec.reflexive
          ? `${aux} de ${infPart}`
          : `${aux} ${connector}${baseInf}`;
    void prefix;
    return {
      pronoun: PRONOUN_LABELS[idx],
      display: `${PRONOUN_LABELS[idx]} ${phrase}`,
      spoken: `${PRONOUN_SPOKEN[idx]} ${phrase}`,
    };
  });

  return {
    formula:
      mode === 'futur_proche'
        ? `aller (présent) + ${spec.infinitive}`
        : `venir (présent) + de / d' + ${spec.infinitive}`,
    forms,
    example: spec.examples[mode],
  };
}

export function buildVerbEntry(spec: VerbSpec): VerbEntry {
  const baseInf = getBaseInfinitive(spec);
  const baseStem = getBaseStem(baseInf);

  // 1. Présent
  const { forms: presForms, expectedEndings: presEndings } = resolvePresentForms(spec, baseInf);
  const presentList: ConjugatedForm[] = spec.impersonal
    ? [
        buildSimpleForm({
          label: PRONOUN_LABELS[2],
          spokenBase: PRONOUN_SPOKEN[2],
          verb: presForms[0],
          expectedStem: baseStem,
          expectedEnding: presEndings[2],
          aspiratedH: spec.aspiratedH,
        }),
      ]
    : [0, 1, 2, 3, 4, 5].map((i) =>
        buildSimpleForm({
          label: PRONOUN_LABELS[i],
          spokenBase: PRONOUN_SPOKEN[i],
          verb: presForms[i],
          expectedStem: baseStem,
          expectedEnding: presEndings[i],
          reflexivePronoun: spec.reflexive ? REFL_PRONOUNS[i] : undefined,
          aspiratedH: spec.aspiratedH,
        }),
      );

  // 2. Passé composé
  const passeComposeList = buildPasseCompose(spec);

  // 3. Imparfait
  const defaultImparfaitStem = spec.impersonal
    ? spec.imparfaitStem ?? baseStem
    : spec.imparfaitStem ?? (presForms[3].endsWith('ons') ? presForms[3].slice(0, -3) : baseStem);
  const imparfaitList: ConjugatedForm[] = spec.impersonal
    ? [
        buildSimpleForm({
          label: PRONOUN_LABELS[2],
          spokenBase: PRONOUN_SPOKEN[2],
          verb: `${defaultImparfaitStem}${ENDINGS_IMPARFAIT[2]}`,
          expectedStem: baseStem,
          expectedEnding: ENDINGS_IMPARFAIT[2],
          aspiratedH: spec.aspiratedH,
        }),
      ]
    : [0, 1, 2, 3, 4, 5].map((i) =>
        buildSimpleForm({
          label: PRONOUN_LABELS[i],
          spokenBase: PRONOUN_SPOKEN[i],
          verb: spec.imparfaitForms ? spec.imparfaitForms[i] : `${defaultImparfaitStem}${ENDINGS_IMPARFAIT[i]}`,
          expectedStem: defaultImparfaitStem === 'ét' ? baseStem : defaultImparfaitStem,
          expectedEnding: ENDINGS_IMPARFAIT[i],
          reflexivePronoun: spec.reflexive ? REFL_PRONOUNS[i] : undefined,
          aspiratedH: spec.aspiratedH,
        }),
      );

  // 4. Futur simple
  const regularFuturStem = getDefaultFuturStem(baseInf);
  const futurStem = spec.futurStem ?? regularFuturStem;
  const futurList: ConjugatedForm[] = spec.impersonal
    ? [
        buildSimpleForm({
          label: PRONOUN_LABELS[2],
          spokenBase: PRONOUN_SPOKEN[2],
          verb: `${futurStem}${ENDINGS_FUTUR[2]}`,
          expectedStem: regularFuturStem,
          expectedEnding: ENDINGS_FUTUR[2],
          aspiratedH: spec.aspiratedH,
        }),
      ]
    : [0, 1, 2, 3, 4, 5].map((i) =>
        buildSimpleForm({
          label: PRONOUN_LABELS[i],
          spokenBase: PRONOUN_SPOKEN[i],
          verb: `${futurStem}${ENDINGS_FUTUR[i]}`,
          expectedStem: regularFuturStem,
          expectedEnding: ENDINGS_FUTUR[i],
          reflexivePronoun: spec.reflexive ? REFL_PRONOUNS[i] : undefined,
          aspiratedH: spec.aspiratedH,
        }),
      );

  // 5. Conditionnel présent
  const condStem = spec.conditionnelStem ?? futurStem;
  const condList: ConjugatedForm[] = spec.impersonal
    ? [
        buildSimpleForm({
          label: PRONOUN_LABELS[2],
          spokenBase: PRONOUN_SPOKEN[2],
          verb: `${condStem}${ENDINGS_IMPARFAIT[2]}`,
          expectedStem: regularFuturStem,
          expectedEnding: ENDINGS_IMPARFAIT[2],
          aspiratedH: spec.aspiratedH,
        }),
      ]
    : [0, 1, 2, 3, 4, 5].map((i) =>
        buildSimpleForm({
          label: PRONOUN_LABELS[i],
          spokenBase: PRONOUN_SPOKEN[i],
          verb: `${condStem}${ENDINGS_IMPARFAIT[i]}`,
          expectedStem: regularFuturStem,
          expectedEnding: ENDINGS_IMPARFAIT[i],
          reflexivePronoun: spec.reflexive ? REFL_PRONOUNS[i] : undefined,
          aspiratedH: spec.aspiratedH,
        }),
      );

  // 6. Impératif
  const imperatif = buildImperatif(spec, presForms, baseStem, baseInf);

  // 7. Subjonctif présent
  let subjForms: string[];
  if (spec.subjonctif) {
    subjForms = [...spec.subjonctif];
  } else if (spec.impersonal) {
    subjForms = [`${baseStem}e`];
  } else {
    const ilsStem = presForms[5].endsWith('ent') ? presForms[5].slice(0, -3) : baseStem;
    const nousStem = presForms[3].endsWith('ons') ? presForms[3].slice(0, -3) : baseStem;
    subjForms = [
      `${ilsStem}e`,
      `${ilsStem}es`,
      `${ilsStem}e`,
      `${nousStem}ions`,
      `${nousStem}iez`,
      `${ilsStem}ent`,
    ];
  }

  const subjonctifList: ConjugatedForm[] = spec.impersonal
    ? [
        buildSimpleForm({
          label: SUBJ_LABELS[2],
          spokenBase: SUBJ_SPOKEN[2],
          verb: subjForms[0],
          expectedStem: baseStem,
          expectedEnding: ENDINGS_SUBJ[2],
          aspiratedH: spec.aspiratedH,
        }),
      ]
    : [0, 1, 2, 3, 4, 5].map((i) =>
        buildSimpleForm({
          label: SUBJ_LABELS[i],
          spokenBase: SUBJ_SPOKEN[i],
          verb: subjForms[i],
          expectedStem: baseStem,
          expectedEnding: ENDINGS_SUBJ[i],
          reflexivePronoun: spec.reflexive ? REFL_PRONOUNS[i] : undefined,
          aspiratedH: spec.aspiratedH,
        }),
      );

  return {
    slug: spec.slug,
    infinitive: spec.infinitive,
    english: spec.english,
    category: spec.category,
    frequencyRank: spec.frequencyRank,
    auxiliary: spec.auxiliary,
    pastParticiple: spec.pastParticiple,
    pastParticipleSpoken: spec.pastParticiple,
    presentParticiple: spec.presentParticiple,
    impersonal: spec.impersonal,
    reflexive: spec.reflexive,
    patternNote: spec.patternNote,
    relatedSlugs: spec.relatedSlugs,
    tenses: {
      present: { forms: presentList, example: spec.examples.present },
      passe_compose: { forms: passeComposeList, example: spec.examples.passe_compose },
      imparfait: { forms: imparfaitList, example: spec.examples.imparfait },
      futur_simple: { forms: futurList, example: spec.examples.futur_simple },
      conditionnel: { forms: condList, example: spec.examples.conditionnel },
      imperatif,
      subjonctif: { forms: subjonctifList, example: spec.examples.subjonctif },
    },
    futurProche: buildPeriphrastic(spec, baseInf, 'futur_proche'),
    passeRecent: buildPeriphrastic(spec, baseInf, 'passe_recent'),
  };
}

/** Builds a deterministic 5-question interactive mini-drill for any verb. */
export function buildVerbDrill(verb: VerbEntry): VerbDrillQuestion[] {
  const drillTenses: { tense: TenseKey; idx: number }[] = verb.impersonal
    ? [
        { tense: 'present', idx: 0 },
        { tense: 'passe_compose', idx: 0 },
        { tense: 'imparfait', idx: 0 },
        { tense: 'futur_simple', idx: 0 },
        { tense: 'subjonctif', idx: 0 },
      ]
    : [
        { tense: 'present', idx: 0 },
        { tense: 'passe_compose', idx: 3 },
        { tense: 'imparfait', idx: 2 },
        { tense: 'futur_simple', idx: 5 },
        { tense: 'subjonctif', idx: 0 },
      ];

  const allTenseCandidates: TenseKey[] = ['present', 'passe_compose', 'imparfait', 'futur_simple', 'conditionnel', 'subjonctif'];

  return drillTenses.map(({ tense, idx }, qIdx) => {
    const forms = verb.tenses[tense].forms;
    const target = forms[Math.min(idx, forms.length - 1)];
    const distractors = new Set<string>();

    // Collect plausible distractors from other tenses for the same person
    for (const otherTense of allTenseCandidates) {
      if (otherTense === tense) continue;
      const otherForms = verb.tenses[otherTense].forms;
      const candidate = otherForms[Math.min(idx, otherForms.length - 1)];
      if (candidate && candidate.verbText !== target.verbText) {
        distractors.add(candidate.verbText);
      }
      if (distractors.size >= 3) break;
    }

    // Fallback distractors from other persons in the same tense
    for (const f of forms) {
      if (distractors.size >= 3) break;
      if (f.verbText !== target.verbText) distractors.add(f.verbText);
    }

    const rawOptions = [target.verbText, ...Array.from(distractors).slice(0, 3)];
    // Deterministic shuffle based on slug + question index so SSR & client match
    const seed = verb.slug.charCodeAt(0) + qIdx * 7;
    const options = [...rawOptions].sort((a, b) => {
      const ha = (a.charCodeAt(0) * 31 + seed) % 97;
      const hb = (b.charCodeAt(0) * 31 + seed) % 97;
      return ha - hb;
    });

    const meta = TENSE_META[tense];
    return {
      id: `${verb.slug}-${tense}-${qIdx}`,
      tense,
      tenseLabel: `${meta.frName} (${meta.enName})`,
      pronoun: target.pronoun,
      prompt: `Choose the ${meta.frName} form for "${target.pronoun}"`,
      answer: target.verbText,
      spoken: target.spoken,
      options,
      explanation: `${target.display} — ${meta.frName} of ${verb.infinitive} (${verb.english}).`,
    };
  });
}
