/** Paper 1 feedback wording (kept apart from the component so it can be imported by tests and the screen without a fast-refresh warning). */
import type { Paper1Aspect, Paper1Verdict } from '../ibdpApi';

export const WRITING_DESCRIPTOR_INTRO = 'Your response best matched this description:';
export const WRITING_BELOW_FIRST_COPY = 'Your response did not reach the first description for this criterion yet.';
export const CONTEXT_NOTE_LEAD = 'Your response missed part of what the task asks. The IB guide says:';
export const CONTEXT_NOTE_CITE = 'Language B guide, p.35';
export const NOT_JUDGED_HEADING = 'This response was not judged';
export const NOT_JUDGED_COPY = 'There was not enough French writing here to judge, or most of it was not in French, so no criterion is described and this did not use up your allowance. Write a complete response in French and send it again.';
export const UNCLEAR_COPY = 'We could not find words in your text that show this clearly, so we cannot say either way.';

export const ASPECTS: ReadonlyArray<{ id: Paper1Aspect; label: string; question: string }> = [
  { id: 'context', label: 'Context', question: 'Does the text fit the situation the task sets?' },
  { id: 'purpose', label: 'Purpose', question: 'Does it do what the task asks it to achieve?' },
  { id: 'audience', label: 'Audience', question: 'Is it written for the reader the task names?' },
  { id: 'text_type', label: 'Text type', question: 'Does it read like the text type you chose?' },
];

export const VERDICT_WORDS: Record<Paper1Verdict, string> = {
  met: 'Met',
  partly: 'Partly met',
  missed: 'Not met',
  unclear: 'Could not tell',
};
