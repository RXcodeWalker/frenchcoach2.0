/**
 * player.ts — plays one Paper 2 listening text: its lines in order, each in its speaker's recorded
 * voice (`ibdp §6`). Never calls Azure: a missing recording, or the recorded-voices flag being off,
 * falls to the browser's French voice (French only — with no French voice there is silence), and the
 * screen is told once so it can say the accents are not heard.
 *
 * The whole text is one `claimPlayback` so a play button's pause/resume/stop (`playbackControl.ts`)
 * works across lines; each engine attaches itself while it sounds. `stopListening()` ends it (leaving
 * the screen, a new play, Exam timing's next phase) and the promise resolves `'stopped'`.
 */
import { claimPlayback, playbackStatusFor, releasePlayback, stopPlayback, subscribePlayback } from '../../../services/audio/playbackControl';
import { playRecorded, primeRecordedAudio, recordedVoicesEnabled, stopRecorded } from '../../../services/tts/recordedVoice';
import { TTS } from '../../../services/tts/ttsService';
import { RECORDED_VOICES, type RecordedVoiceId } from '../../../services/tts/voiceKey';
import type { ListeningText } from '../../../data/ibdp/listeningTypes';

/** The id a play button for the listening screen uses with `playbackStatusFor`. */
export const LISTENING_PLAYBACK_ID = 'ibdp-listening';

/** Said once when a text is read by the device's voice instead of the recorded regional voices. */
export const REGIONAL_VOICES_MISSING_NOTE =
  "Recorded regional voices aren't available for this text yet, so your device's French voice reads it — you won't hear the accents.";

/** Said instead when the device has no French voice and a text needs it. */
export const NO_FRENCH_VOICE_NOTE = "This device has no French voice, so this text can't be played here. Try another browser or device.";

/** Silence between one speaker's line and the next. */
export const SPEAKER_GAP_MS = 700;

/** `silent`: a line needed the device's voice and the device has no French voice, so the text cannot be played here. */
export type ListeningPlayResult = 'completed' | 'stopped' | 'silent';

export interface PlayTextOptions {
  /** The line that is about to sound (its index in `text.lines`); `null` once the text ends or stops. */
  onLine?: (index: number | null) => void;
  /** Called at most once per play: a line was read by the browser voice (or could not be heard at all). */
  onFallback?: () => void;
  /** Called once when the text cannot be heard at all (no recording, no French device voice). The play then ends `silent`. */
  onSilent?: () => void;
  gapMs?: number;
}

let epoch = 0;
let cancelGap: (() => void) | null = null;

function recordedVoiceOf(id: string): RecordedVoiceId {
  return id in RECORDED_VOICES ? (id as RecordedVoiceId) : 'henri';
}

/** Resolves after `ms`, or at once when the play is cut off (it then reports `false`). */
function gap(ms: number, mine: number): Promise<boolean> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      cancelGap = null;
      resolve(epoch === mine);
    }, ms);
    cancelGap = () => {
      clearTimeout(timer);
      cancelGap = null;
      resolve(false);
    };
  });
}

/** Holds while the learner has paused (the pause is between two lines, so no engine holds it). */
function waitWhilePaused(mine: number): Promise<void> {
  if (playbackStatusFor(LISTENING_PLAYBACK_ID) !== 'paused' || epoch !== mine) return Promise.resolve();
  return new Promise((resolve) => {
    const off = subscribePlayback(() => {
      if (playbackStatusFor(LISTENING_PLAYBACK_ID) !== 'paused' || epoch !== mine) {
        off();
        resolve();
      }
    });
  });
}

/** Ends whatever listening play is sounding or waiting. Safe to call at any time. */
export function stopListening(): void {
  epoch += 1;
  cancelGap?.();
  stopPlayback();
  stopRecorded();
  TTS.stop();
}

/** Plays every line of `text` once, in order. Never rejects. */
export async function playListeningText(text: ListeningText, options: PlayTextOptions = {}): Promise<ListeningPlayResult> {
  stopListening();
  const mine = epoch;
  const token = claimPlayback(LISTENING_PLAYBACK_ID);
  const voiceOf = new Map(text.speakers.map((s) => [s.id, s.voice]));
  const useRecorded = recordedVoicesEnabled();
  let warned = false;
  const warn = () => {
    if (warned) return;
    warned = true;
    options.onFallback?.();
  };
  if (useRecorded) primeRecordedAudio();

  try {
    for (let i = 0; i < text.lines.length; i++) {
      if (epoch !== mine) return 'stopped';
      await waitWhilePaused(mine);
      if (epoch !== mine) return 'stopped';
      options.onLine?.(i);
      const line = text.lines[i];
      let result: 'played' | 'missing' | 'stopped' = 'missing';
      if (useRecorded) result = await playRecorded(line.text, { voice: recordedVoiceOf(voiceOf.get(line.speaker) ?? 'henri') });
      if (result === 'stopped' || epoch !== mine) return 'stopped';
      if (result === 'missing') {
        await TTS.ensureVoiceReady();
        if (epoch !== mine) return 'stopped';
        // French only: an English voice never reads French here — the text cannot be played, and the screen says so.
        if (!(TTS.isSupported() && TTS.hasFrenchVoice())) {
          options.onSilent?.();
          return 'silent';
        }
        warn();
        try {
          await TTS.speak(line.text);
        } catch {
          // A voice that fails mid-line is skipped; the next line tries again.
        }
        if (epoch !== mine) return 'stopped';
      }
      if (i < text.lines.length - 1) {
        if (!(await gap(options.gapMs ?? SPEAKER_GAP_MS, mine))) return 'stopped';
      }
    }
    return 'completed';
  } finally {
    if (epoch === mine) options.onLine?.(null);
    releasePlayback(token);
  }
}
