/**
 * Melody Mirror's wording (ADR 0018): it describes the two lines and the
 * recording, never the learner's performance — no score, "correct", "wrong",
 * "better" or "match". `melodyCopy.test.ts` bans those words.
 */

export const MELODY_TITLE = 'Melody Mirror';
export const MELODY_HOME_NOTE = 'See your voice rise and fall next to a native reading';
export const MELODY_PICK_INTRO = 'Pick a sentence. You’ll see the tune of a native reading, then your own line drawn over it.';
export const MELODY_INTRO = 'Listen to the native reading and watch its line: up is higher, down is lower. Then say the sentence and see yours.';

export const NATIVE_LOADING = 'Getting the native reading…';
export const NATIVE_MISSING = 'There’s no native recording for this sentence yet. Pick another one.';
export const ENGINE_FAILED = 'Melody Mirror couldn’t load. Check your connection, then try again.';

export const RECORD_LABEL = 'Tap and say the sentence';
export const RECORD_AGAIN_LABEL = 'Tap to say it again';
export const DRAWING = 'Drawing your line…';

export const TAKE_UNCLEAR = 'I couldn’t hear a clear voice in that take. A quieter spot, or holding the phone nearer, usually helps.';
export const TAKE_TOO_SHORT = 'That take was very short. Say the whole sentence, then tap to stop.';
export const TAKE_FAILED = 'I couldn’t read that recording. Try once more.';
export const MIC_UNAVAILABLE = 'The microphone isn’t available. Check the browser’s permission, then try again.';

export const ROUGH_NOTE = 'Lined up roughly: the take didn’t follow the sentence closely enough to line it up word by word.';
export const HOW_TO_READ =
  'Each line is one voice, drawn around its own usual pitch, so a low voice and a high voice share the chart. A gap is a pause or a sound with no voice in it, like s or t.';
export const ONE_READING = 'This is one native reading. French speakers vary, so listen to both and let your ear decide.';
export const KEPT_ON_DEVICE = 'Your recording stays on this device and is gone when you leave this screen.';

export const LEGEND_NATIVE = 'Native';
export const LEGEND_YOU = 'You';

export function chartLabel(hasLearner: boolean): string {
  return hasLearner
    ? 'Two pitch lines over time: the native reading and your take, each around its own usual pitch.'
    : 'The pitch line of the native reading over time.';
}

/** The Lab's Compare step (Stage 2b): the take just checked, drawn over the native reading. */
export const SEE_MELODY = 'See the melody';
export const HIDE_MELODY = 'Hide the melody';
export const TAKE_MELODY_NOTE = 'Your take from above, drawn over the native reading. Up is higher, down is lower.';
