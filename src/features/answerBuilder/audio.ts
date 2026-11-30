import { TTS } from '../../services/tts/ttsService';

/**
 * What Answer Builder hears and says. The answer is assembled on the device
 * from the learner's choices (hundreds of combinations), so no line of it is in
 * the recorded-voice catalogue and none costs Azure characters: it is said by
 * the browser's own French voice, and only when the device has one — an English
 * voice reading French would teach the wrong sound. Voice and speech-support
 * detection are Verb Gym's, which solved the same two problems.
 */
export { sayIsSupported, useFrenchVoice, useOnline, type VoiceStatus } from '../verbGym/audio';

/** The slow replay: the browser voice's 0.6 (the same as Shadowing's "slow"). */
export const SLOW_RATE = 0.6;

/** Says `text` in the browser's French voice. Resolves when it ends or is cut off, so `PlayButton` can pause and resume it. */
export function sayAnswer(text: string, slow = false): Promise<void> {
  return TTS.speak(text, { rate: slow ? SLOW_RATE : undefined }).catch(() => undefined);
}

export function stopSpeaking(): void {
  TTS.stop();
}
