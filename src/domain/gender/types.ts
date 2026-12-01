export type Gender = 'm' | 'f';
export type GenderLevel = 'A1' | 'A2' | 'B1';

/**
 * How far a rule can be trusted.
 *  - solid: no common exception.
 *  - good: a few exceptions, every one worth learning by name.
 *  - rough: a rule of thumb with several exceptions.
 *  - mixed: the ending does not decide the gender, the meaning does.
 * These labels are a teaching device written for this app (UNVALIDATED: no
 * official source grades French gender rules) and the guide says so.
 */
export type Strength = 'solid' | 'good' | 'rough' | 'mixed';

export interface Rule {
  id: string;
  /** Shown to the learner: "-age", "Colours". */
  label: string;
  kind: 'ending' | 'meaning';
  /** Lower-case endings, accents kept. Empty for a meaning rule. */
  endings: readonly string[];
  /** What the rule predicts; null when it predicts nothing (a mixed ending). */
  gender: Gender | null;
  strength: Strength;
  /** One plain sentence: the rule and an example or two. */
  tip: string;
  /** When the rule first appears in a round. */
  level: GenderLevel;
}

export interface Noun {
  /** Permanent: "my case file" refers to it. A lower-case ASCII slug of `fr`. */
  id: string;
  /** The bare word, no article. Countries keep their capital. */
  fr: string;
  en: string;
  gender: Gender;
  level: GenderLevel;
  /**
   * A meaning rule that applies instead of the ending (colours, days, countries),
   * or 'none' for a word the endings say nothing about.
   */
  rule?: string;
  /** What to say in place of "un/une <word>": "en France", "au Japon". */
  say?: string;
  /** Why, for a word under a mixed rule or a famous exception. */
  why?: string;
}

export interface Twin {
  id: string;
  fr: string;
  m: string;
  f: string;
  level: GenderLevel;
}
