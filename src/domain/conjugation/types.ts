/**
 * The conjugation engine's vocabulary (docs/systems/verb-gym.md). Pure data
 * types: the engine is plain TypeScript with no imports from the app, and
 * every form it produces comes from rules and verb data written in this repo
 * (docs/decisions/0017-verb-data-is-written-in-house.md) — no outside table.
 */

/** The nine subjects a learner is drilled on. */
export type SubjectId = 'je' | 'tu' | 'il' | 'elle' | 'on' | 'nous' | 'vous' | 'ils' | 'elles';

/** A place in a six-person paradigm: 0 je, 1 tu, 2 il/elle/on, 3 nous, 4 vous, 5 ils/elles. */
export type Slot = 0 | 1 | 2 | 3 | 4 | 5;

export type Six = readonly [string, string, string, string, string, string];
export type Three = readonly [string, string, string];
/** Masculine singular, feminine singular, masculine plural, feminine plural. */
export type Four = readonly [string, string, string, string];

/** Tenses and moods that take a subject. */
export const TENSES = [
  'present',
  'imparfait',
  'passe-compose',
  'plus-que-parfait',
  'futur-proche',
  'futur-simple',
  'futur-anterieur',
  'conditionnel',
  'conditionnel-passe',
  'imperatif',
  'subjonctif',
  'subjonctif-passe',
  'passe-simple',
] as const;
export type TenseId = (typeof TENSES)[number];

/** The two participles: forms with no subject. */
export const PARTICIPLES = ['participe-present', 'participe-passe'] as const;
export type ParticipleId = (typeof PARTICIPLES)[number];

/** Anything a learner can be asked for. */
export type FormId = TenseId | ParticipleId;
export const FORMS: readonly FormId[] = [...TENSES, ...PARTICIPLES];

export type Level = 'A1' | 'A2' | 'B1' | 'B2';
export const LEVELS: readonly Level[] = ['A1', 'A2', 'B1', 'B2'];

export type Aux = 'avoir' | 'etre';

/**
 * The principal parts of one verb: every simple tense written out in full
 * (six forms, no pronoun), the participles, and the helper. Every model
 * (regular family or irregular verb) produces one of these; the conjugator
 * only ever reads it.
 */
export interface Principal {
  pres: Six;
  impf: Six;
  fut: Six;
  cond: Six;
  subj: Six;
  ps: Six;
  /** tu, nous, vous. `null`: the verb has no imperative (pouvoir, devoir…). */
  imp: Three | null;
  pp: Four;
  prp: string;
  aux: Aux;
  /** Other accepted spellings, by simple tense and slot (paie / paye). The primary is always the table above. */
  alts?: Partial<Record<'pres' | 'impf' | 'fut' | 'cond' | 'subj' | 'ps' | 'imp', Partial<Record<number, readonly string[]>>>>;
}

/** One verb as the drills know it. */
export interface Verb {
  /** The infinitive exactly as taught: "manger", "se laver", "s'habiller". Permanent: "my slips" refers to it. */
  inf: string;
  /** Without the reflexive pronoun. */
  bare: string;
  reflexive: boolean;
  en: string;
  level: Level;
  /** Key into the model registry. */
  model: string;
  /** Helper for compound tenses. `both`: être when intransitive, avoir with an object — être is the one drilled, avoir also accepted. */
  aux: Aux | 'both';
  /** Only the il form exists (falloir, pleuvoir, neiger). */
  impersonal: boolean;
  /** The past participle does not agree with the subject even though the verb is reflexive (se parler, se plaire). */
  noAgreement: boolean;
  /** Begins with an aspirated h: je hurle, not j'hurle. */
  hAspire: boolean;
  /** Which pool chips the verb belongs to. */
  tags: readonly VerbTag[];
}

export type VerbTag = 'regular-er' | 'regular-ir' | 'regular-re' | 'spelling' | 'irregular' | 'etre' | 'reflexive';

/** One answer, ready to mark and to show. */
export interface Conjugation {
  form: FormId;
  subject: SubjectId | null;
  /** The verb part a learner types: "ai mangé", "me lave", "vais manger". */
  answer: string;
  /** Other accepted spellings of `answer` (agreement, -ayer verbs, avoir for a "both" verb). */
  alts: readonly string[];
  /** The whole phrase as it is said: "j'ai mangé", "que tu manges", "lave-toi". */
  phrase: string;
}
