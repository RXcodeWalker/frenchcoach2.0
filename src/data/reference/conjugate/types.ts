export type VerbCategory =
  | 'regular-er'
  | 'regular-ir'
  | 'regular-re'
  | 'stem-changing'
  | 'reflexive'
  | 'irregular';

export type AuxiliaryVerb = 'avoir' | 'être';

export type TenseKey =
  | 'present'
  | 'passe_compose'
  | 'imparfait'
  | 'futur_simple'
  | 'conditionnel'
  | 'imperatif'
  | 'subjonctif';

export type SummaryTenseKey = 'futur_proche' | 'passe_recent';

export type SegmentRole = 'aux' | 'reflexive' | 'stem' | 'ending' | 'irregular';

export interface FormSegment {
  text: string;
  role: SegmentRole;
}

export interface ConjugatedForm {
  /** Display pronoun label (e.g. "je", "j'", "il / elle / on", "qu'il / qu'elle"). */
  pronoun: string;
  /** Whether pronoun elides directly onto the verb with no space (e.g. "j'", "qu'il" -> false, "que j'" -> true). */
  elided: boolean;
  /** Exact conjugated verb text (concatenation of segments). */
  verbText: string;
  /** Full display phrase combining pronoun and verbText. */
  display: string;
  /** Clean spoken French text for Web Speech synthesis (no "(e)" or "/ elle / on"). */
  spoken: string;
  /** Breakdown of verbText for visual stem/ending/irregular highlighting. */
  segments: FormSegment[];
  /** True when the stem or ending diverges from the regular verb pattern. */
  isIrregular: boolean;
}

export interface TenseExample {
  fr: string;
  en: string;
}

export interface TenseConjugation {
  forms: ConjugatedForm[];
  example: TenseExample;
  note?: string;
}

export interface PeriphrasticForm {
  pronoun: string;
  display: string;
  spoken: string;
}

export interface PeriphrasticSummary {
  formula: string;
  forms: PeriphrasticForm[];
  example: TenseExample;
}

export interface VerbEntry {
  slug: string;
  infinitive: string;
  english: string;
  category: VerbCategory;
  frequencyRank: number;
  auxiliary: AuxiliaryVerb;
  pastParticiple: string;
  pastParticipleSpoken: string;
  presentParticiple: string;
  impersonal?: boolean;
  reflexive?: boolean;
  patternNote: string;
  relatedSlugs: readonly string[];
  tenses: Record<TenseKey, TenseConjugation>;
  futurProche: PeriphrasticSummary;
  passeRecent: PeriphrasticSummary;
}

export interface VerbDrillQuestion {
  id: string;
  tense: TenseKey;
  tenseLabel: string;
  pronoun: string;
  prompt: string;
  answer: string;
  spoken: string;
  options: string[];
  explanation: string;
}

export interface TenseMeta {
  key: TenseKey;
  frName: string;
  enName: string;
  usage: string;
}

export const TENSE_META: Record<TenseKey, TenseMeta> = {
  present: {
    key: 'present',
    frName: 'Présent',
    enName: 'Present',
    usage: 'Current actions, habits, and general truths.',
  },
  passe_compose: {
    key: 'passe_compose',
    frName: 'Passé composé',
    enName: 'Perfect past',
    usage: 'Completed events at a specific moment in the past.',
  },
  imparfait: {
    key: 'imparfait',
    frName: 'Imparfait',
    enName: 'Imperfect',
    usage: 'Ongoing past states, descriptions, and repeated habits ("used to").',
  },
  futur_simple: {
    key: 'futur_simple',
    frName: 'Futur simple',
    enName: 'Simple future',
    usage: 'Future plans and predictions ("will").',
  },
  conditionnel: {
    key: 'conditionnel',
    frName: 'Conditionnel présent',
    enName: 'Present conditional',
    usage: 'Polite requests and hypothetical outcomes ("would").',
  },
  imperatif: {
    key: 'imperatif',
    frName: 'Impératif',
    enName: 'Imperative',
    usage: 'Commands, advice, and invitations.',
  },
  subjonctif: {
    key: 'subjonctif',
    frName: 'Subjonctif présent',
    enName: 'Present subjunctive',
    usage: 'Necessity, wishes, doubt, and emotion after que (e.g. il faut que).',
  },
};

export const TENSE_ORDER: readonly TenseKey[] = [
  'present',
  'passe_compose',
  'imparfait',
  'futur_simple',
  'conditionnel',
  'imperatif',
  'subjonctif',
];

export const CATEGORY_META: Record<
  VerbCategory,
  { label: string; shortLabel: string; description: string }
> = {
  'regular-er': {
    label: 'Regular -er verbs',
    shortLabel: 'Regular -er',
    description: 'The largest French verb group: predictable stems and -e, -es, -e, -ons, -ez, -ent endings.',
  },
  'regular-ir': {
    label: 'Regular -ir verbs',
    shortLabel: 'Regular -ir',
    description: 'Predictable -is, -is, -it, -issons, -issez, -issent endings with -iss- in plural forms.',
  },
  'regular-re': {
    label: 'Regular -re verbs',
    shortLabel: 'Regular -re',
    description: 'Predictable -s, -s, -, -ons, -ez, -ent endings and past participles ending in -u.',
  },
  'stem-changing': {
    label: 'Stem-changing -er verbs',
    shortLabel: 'Stem-changing',
    description: 'Follow regular endings with small spelling or accent shifts (-ger, -cer, e/é → è, -yer, -eler).',
  },
  reflexive: {
    label: 'Reflexive verbs (se)',
    shortLabel: 'Reflexive',
    description: 'Paired with me, te, se, nous, vous, se and always conjugated with être in compound tenses.',
  },
  irregular: {
    label: 'Essential irregular verbs',
    shortLabel: 'Irregular',
    description: 'High-frequency core verbs with unique stems or endings that anchor everyday French.',
  },
};
