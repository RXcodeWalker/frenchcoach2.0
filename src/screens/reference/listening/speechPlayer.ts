import type { ListeningLine, ListeningSpeaker, SpeakerRole } from '../../../data/reference/listening';

export type PlaybackSpeed = 0.75 | 0.9 | 1.0 | 1.2;
export const PLAYBACK_SPEEDS: readonly PlaybackSpeed[] = [0.75, 0.9, 1.0, 1.2];

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window
  );
}

function getFrenchVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  const voices = window.speechSynthesis.getVoices();
  const exact = voices.filter((v) => v.lang.toLowerCase() === 'fr-fr');
  const broad = voices.filter((v) => v.lang.toLowerCase().startsWith('fr'));
  return exact.length > 0 ? exact : broad;
}

function pickVoiceForSpeaker(
  speaker: ListeningSpeaker | undefined,
  frenchVoices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  if (frenchVoices.length === 0) return null;
  if (frenchVoices.length === 1) return frenchVoices[0];

  if (speaker?.voiceHint === 'female') {
    const match = frenchVoices.find((v) => /female|femme|am[eé]lie|audrey|hortense|julie|marie|denise/i.test(v.name));
    if (match) return match;
    return frenchVoices[0];
  }
  if (speaker?.voiceHint === 'male') {
    const match = frenchVoices.find((v) => /male|homme|thomas|paul|henri|nicolas|daniel/i.test(v.name));
    if (match) return match;
    return frenchVoices[1] ?? frenchVoices[0];
  }
  return frenchVoices[0];
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  const synth = window.speechSynthesis;
  if (synth.paused) synth.resume();
  if (synth.speaking || synth.pending) {
    synth.cancel();
  }
}

export function pauseSpeech(): void {
  if (!isSpeechSupported()) return;
  if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeech(): void {
  if (!isSpeechSupported()) return;
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
}

export function speakPhrase(text: string, speed: PlaybackSpeed = 1.0, onEnd?: () => void): boolean {
  if (!isSpeechSupported()) return false;
  stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'fr-FR';
  utterance.rate = speed;
  utterance.pitch = 1.0;
  const voices = getFrenchVoices();
  if (voices[0]) utterance.voice = voices[0];
  if (onEnd) {
    utterance.onend = () => onEnd();
    utterance.onerror = () => onEnd();
  }
  window.speechSynthesis.speak(utterance);
  return true;
}

export interface SequenceCallbacks {
  onLineStart: (index: number) => void;
  onFinish: () => void;
  onError: () => void;
}

/**
 * Plays a sequence of dialogue/story lines starting at `startIndex`.
 * Returns a cancellation function that stops playback and invalidates pending callbacks.
 */
export function playLineSequence(
  lines: readonly ListeningLine[],
  speakers: readonly ListeningSpeaker[],
  startIndex: number,
  speed: PlaybackSpeed,
  callbacks: SequenceCallbacks,
): () => void {
  if (!isSpeechSupported() || startIndex < 0 || startIndex >= lines.length) {
    callbacks.onFinish();
    return () => {};
  }

  let cancelled = false;
  const speakerMap = new Map<SpeakerRole, ListeningSpeaker>(speakers.map((s) => [s.id, s]));

  const speakAt = (idx: number) => {
    if (cancelled) return;
    if (idx >= lines.length) {
      callbacks.onFinish();
      return;
    }

    const line = lines[idx];
    const speaker = speakerMap.get(line.speaker);
    const voices = getFrenchVoices();
    const voice = pickVoiceForSpeaker(speaker, voices);

    const utterance = new SpeechSynthesisUtterance(line.fr);
    utterance.lang = 'fr-FR';
    utterance.pitch = speaker?.pitch ?? 1.0;
    utterance.rate = Math.min(2.0, Math.max(0.5, speed * (speaker?.rateOffset ?? 1.0)));
    if (voice) utterance.voice = voice;

    callbacks.onLineStart(idx);

    utterance.onend = () => {
      if (cancelled) return;
      speakAt(idx + 1);
    };

    utterance.onerror = (e) => {
      if (cancelled) return;
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      callbacks.onError();
    };

    window.speechSynthesis.speak(utterance);
  };

  stopSpeech();
  speakAt(startIndex);

  return () => {
    cancelled = true;
    stopSpeech();
  };
}
