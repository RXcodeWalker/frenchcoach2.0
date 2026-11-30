import type { Frame, SlotKind } from '../../data/answerBuilder';

/**
 * What each of the five parts is, in the words the learner reads. The parts
 * are a teaching device for "develop your answer", not a mark scheme
 * (`docs/systems/answer-builder.md` §1).
 */
export interface StructureInfo {
  label: string;
  /** The heading over the cards for this part. */
  choose: string;
  /** One line: what this part does for the answer. */
  does: string;
  /** French words that signal it, for the setup explainer and the round summary. */
  signals: string;
}

export const STRUCTURES: Record<SlotKind, StructureInfo> = {
  opinion: {
    label: 'Opinion',
    choose: 'Choose the opinion',
    does: 'Says what you think, not just what is true.',
    signals: 'J’adore…, Je trouve que…, À mon avis…',
  },
  reason: {
    label: 'Reason',
    choose: 'Choose the reason',
    does: 'Says why, so your opinion is explained.',
    signals: 'parce que…, car…, puisque…',
  },
  example: {
    label: 'Example',
    choose: 'Choose the example',
    does: 'Shows your point with something real: a moment, a place, a person.',
    signals: 'Par exemple, …',
  },
  timeFrame: {
    label: 'Time frame',
    choose: 'Choose the next sentence',
    does: 'Moves the answer out of the present, into the past or the future.',
    signals: 'l’année dernière, j’ai… · le week-end prochain, je vais…',
  },
  connective: {
    label: 'Linking word',
    choose: 'Choose the linking word',
    does: 'Joins one idea to the next, and tells the listener how they fit.',
    signals: 'De plus, · Mais · Donc · Cependant, …',
  },
};

/** The line under the heading while a part is being chosen. */
export function slotHint(slot: SlotKind, frame: Frame): string {
  switch (slot) {
    case 'opinion':
      return 'Say what you think about it.';
    case 'reason':
      return 'Now say why.';
    case 'example':
      return 'Show your point with something real.';
    case 'timeFrame':
      return frame === 'past' ? 'Go back to the past: what happened?' : 'Look ahead to the future: what will you do?';
    case 'connective':
      return 'How does the next sentence fit with what you have said?';
  }
}
