/**
 * Melody Mirror's display shape (ADR 0018): plotted points and neutral flags
 * only — no score, distance, percentage or match figure. `types.test.ts`
 * fails if a field is added.
 */

/** One plotted point. */
export interface MelodyPoint {
  /** 0–1 across the native reading's speech, start to end. */
  x: number;
  /** Semitones from this speaker's own median pitch, clamped to the chart's range. */
  y: number;
}

/** How the learner's take was placed on the native clock. */
export type MelodyAlignment =
  /** Lined up by what was said (MFCC + DTW). */
  | 'matched'
  /** The alignment wasn't trusted: the take was stretched evenly over the native reading. */
  | 'rough'
  /** No take yet, or nothing to place. */
  | 'none';

/** Whether there was enough clear voice in the take to draw. About the recording, never the learner. */
export type MelodyVoice = 'clear' | 'unclear' | 'none';

export interface MelodyView {
  /** The native line, broken where the voice stops (pauses, voiceless consonants). */
  native: MelodyPoint[][];
  /** The learner's line on the native clock; empty without a usable take. */
  learner: MelodyPoint[][];
  alignment: MelodyAlignment;
  learnerVoice: MelodyVoice;
}
