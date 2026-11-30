/**
 * Answer Builder's content model. The bank is hand-written (never AI-generated,
 * never read from the exam bank, a past paper or Learn): every line is exactly
 * what the learner reads, hears and says.
 *
 * A prompt is one exam-style question, a plain direct answer (the "seed", in the
 * present), and the parts that develop it. Each part has one card that belongs
 * and decoys that teach what the part is *not*; which decoy is which is fixed by
 * its position, so the bank carries no trap labels.
 *
 * Nothing here is a mark, a band or a rubric number. The five parts are a
 * teaching device for "develop your answer" and are UNVALIDATED as a
 * description of any examiner's mark scheme (`docs/systems/answer-builder.md` §1).
 */

/** The five parts of a developed answer, in the order the learner builds them. */
export type SlotKind = 'opinion' | 'reason' | 'example' | 'timeFrame' | 'connective';

/** The second time frame the answer visits: the present answer goes to the past or the future. */
export type Frame = 'past' | 'future';

/** How the part after a linking word relates to the part before it. */
export type Relation = 'addition' | 'contrast' | 'consequence';

/** Warm-up-and-exam level (A2) and stretch (B1): the labels Learn uses. */
export type Level = 'A2' | 'B1';
export const LEVELS: readonly Level[] = ['A2', 'B1'];

export type TopicKey = 'free-time' | 'family' | 'school' | 'holidays' | 'food-health' | 'town' | 'work' | 'technology';

export const TOPICS: readonly { key: TopicKey; label: string }[] = [
  { key: 'free-time', label: 'Free time' },
  { key: 'family', label: 'Family and friends' },
  { key: 'school', label: 'School' },
  { key: 'holidays', label: 'Holidays' },
  { key: 'food-health', label: 'Food and health' },
  { key: 'town', label: 'My town' },
  { key: 'work', label: 'Work and future' },
  { key: 'technology', label: 'Technology' },
];

export interface Line {
  fr: string;
  en: string;
}

/** The card that belongs. `signal` is the exact words of `fr` that carry the structure (shown in bold). */
export interface RightLine extends Line {
  signal: string;
}

/**
 * Writing conventions the engine's sentence-joining relies on (`bank.test.ts` checks them):
 *  - `seed`, `example` and a time frame are whole sentences ending in a full stop;
 *  - an `opinion` and a `reason` are clauses with **no** final punctuation — the answer reads
 *    "<opinion> <reason>." as one sentence ("J’adore ça parce que c’est amusant.");
 *  - a reason (right or decoy) starts with its own word (parce que, car, puisque) or, for the
 *    "opinion again" decoy, with "et";
 *  - apostrophes are typographic (’), the way the rest of the app writes French.
 */
export interface Part {
  right: RightLine;
  /**
   * [0] a card of the wrong *sort* for this part, [1] a card of the right sort that does not belong:
   *   opinion  → [a reason, a plain fact]
   *   reason   → [an opinion again, a reason for something else]
   *   example  → [the reason said again, an example of something else]
   */
  wrong: readonly [Line, Line];
}

/** One way the answer can reach a second time frame. */
export interface TimeFrameSet {
  /** How this sentence relates to what came before it, which decides the linking word. */
  relation: Relation;
  right: RightLine;
  /** The time word and the verb disagree ("Le week-end dernier, nous gagnons…"). */
  mismatch: Line;
}

export interface Prompt {
  /** Permanent: the learner's recent list refers to it. Never reuse or renumber. */
  id: string;
  topic: TopicKey;
  level: Level;
  fr: string;
  en: string;
  /** The plain direct answer, in the present: the "before" picture. */
  seed: Line;
  opinion: Part;
  reason: Part;
  example: Part;
  past: TimeFrameSet;
  future: TimeFrameSet;
}

export const line = (fr: string, en: string): Line => ({ fr, en });
export const right = (fr: string, en: string, signal: string): RightLine => ({ fr, en, signal });
