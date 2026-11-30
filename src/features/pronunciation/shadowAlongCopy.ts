/**
 * Everything Shadow-along says (docs/plans/shadow-along.md §5–§6). Pure, so the
 * wording rules are tested in one place (`shadowAlongCopy.test.ts`):
 *
 *  - Feedback only (owner D1, ADR 0010): "words we caught", never a verdict. No
 *    "wrong", no "incorrect", no score, mark, grade, band or number of words.
 *  - A word that is not lit is "not heard this time", never a fault: a
 *    recogniser mishears learners and accents.
 *  - Each lit state has a glyph or an underline AND a legend entry, never
 *    colour alone.
 */
import type { LiveHeardError } from './useLiveHeard';

export const SHADOW_TITLE = 'Shadow along';
export const SHADOW_INTRO =
  'Listen to Henri, then say the sentence yourself. The words move with his voice, and light up when we hear you say them.';

export const LEGEND = [
  { key: 'now', label: 'Henri is saying this word' },
  { key: 'pace', label: 'Keep pace with this word' },
  { key: 'caught', label: 'We heard you say it' },
] as const;

export type ShadowPhase = 'idle' | 'playing' | 'speaking' | 'after';

export const PHASE_LINE: Readonly<Record<ShadowPhase, string>> = {
  idle: 'Listen first, then tap Your turn.',
  playing: 'Listening to Henri…',
  speaking: 'Your turn: say the sentence. Words light up as we hear them.',
  after: 'Lit words are the ones we caught. The others weren’t heard this time. Listen and try again whenever you like.',
};

export const NO_TIMINGS_NOTE =
  'This sentence has no word timing yet, so the words don’t move with the voice. They still light up as you speak.';

export const NO_AUDIO_NOTE = 'Native audio isn’t available on this device, so there is nothing to shadow here.';

export const UNSUPPORTED_NOTE =
  'Speaking along needs Chrome (or the Android app). You can still listen and watch the words move.';

export const SPEECH_ERROR_NOTE: Readonly<Record<LiveHeardError, string>> = {
  denied: 'The microphone is blocked. Allow it in your browser’s settings to speak along.',
  offline: 'Listening needs an internet connection in this browser.',
  unavailable: 'We couldn’t use the microphone here. You can still listen and watch the words move.',
};

export const SHADOW_PICK_TITLE = 'Shadow a sentence';
export const SHADOW_PICK_INTRO = 'Pick a sentence. Henri says it with the words moving, then you say it along and see which words we caught.';
export const SHADOW_HOME_NOTE = 'Follow Henri word by word, then say it';

export const SPEAK_LABEL = 'Your turn';
export const STOP_LABEL = 'Stop';
export const DONE_LABEL = 'Done';
