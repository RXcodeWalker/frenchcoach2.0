import { dayDiff } from '../../domain/pronunciation/lab/takeTimeline';

/**
 * The words of "You, then and now" (docs/plans/then-and-now-takes.md). Feedback
 * only (ADR 0010, ADR 0005): never a count, a score, a colour or a verdict about
 * which take was better — two recordings of the same sentence, side by side, and
 * the learner's own ear. `thenNowCopy.test.ts` holds the wording to that.
 */

export const THEN_NOW_TITLE = 'You, then and now';
export const THEN_NOW_SUBTITLE = 'Your own voice, side by side';

export const THEN_NOW_INTRO =
  'Hear the same sentence from two different days, in your own voice. A different room or microphone sounds different, so listen for how each one feels to say.';

/** Said once on the screen and near any ▶ that plays a kept take. */
export const DEVICE_NOTE =
  'Kept on this device only, and not backed up. Clearing your browser data, or a long break on some phones, can remove them.';

export const EVICTED_NOTE =
  'Your earlier recordings are no longer on this device. Your browser cleared them. New ones will build up again from your next sentence.';

export const EMPTY_NOTE =
  'Nothing kept yet. When you say a sentence in the Pronunciation Lab or the monthly check, a copy stays on this device. Say it again another day and the two will be here, side by side.';

export const SIGNED_OUT_NOTE = 'Sign in to keep your recordings on this device and hear them next to today’s.';

export const SAY_AGAIN = 'Say it again';
export const DELETE_SENTENCE = 'Delete these recordings';
export const DELETE_CONFIRM = 'Delete them for good?';
export const DELETE_ALL = 'Delete all my recordings';
export const PLAY_BOTH = 'Play both';
export const WAITING_FOR_SECOND = (when: string): string => `One take so far, from ${when}. Say it again on another day to hear the two together.`;
export const DUE_NOTE = 'It has been a while. A good time to say it again.';

/** The home card: a count of sentences with a pair, else the invitation. */
export function homeCardNote(paired: number, kept: number): string {
  if (paired > 0) return paired === 1 ? 'One sentence to hear then and now' : `${paired} sentences to hear then and now`;
  if (kept > 0) return 'Say a sentence again another day to hear the two together';
  return 'Your own recordings, side by side';
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "Today", "14 September", or "14 September 2026" when it is not this year: a stored day, written for a person. */
export function takeDayLabel(day: string, today: string): string {
  if (day === today) return 'Today';
  const [y, m, d] = day.split('-').map(Number);
  const base = `${d} ${MONTHS[m - 1]}`;
  return y === Number(today.slice(0, 4)) ? base : `${base} ${y}`;
}

/** The ▶ label for one kept take: "You, 14 September" / "You, today". */
export function playLabel(day: string, today: string): string {
  const when = takeDayLabel(day, today);
  return `You, ${when === 'Today' ? 'today' : when}`;
}

/** "3 weeks apart" — how far apart two kept takes are, in plain words. */
export function gapLabel(fromDay: string, toDay: string): string {
  const days = dayDiff(fromDay, toDay);
  if (days < 14) return days === 1 ? '1 day apart' : `${days} days apart`;
  if (days < 60) return `${Math.round(days / 7)} weeks apart`;
  return `${Math.round(days / 30)} months apart`;
}
