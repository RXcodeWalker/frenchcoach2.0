import type { ReadingSentence } from '../../../data/reference/reading';

export type ReadSpeed = 0.75 | 0.9 | 1.0 | 1.2;
export const READ_SPEEDS: readonly ReadSpeed[] = [0.75, 0.9, 1.0, 1.2];

export function isReaderSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window
  );
}

function selectFrenchVoice(): SpeechSynthesisVoice | null {
  if (!isReaderSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase() === 'fr-fr' && v.localService) ??
    voices.find((v) => v.lang.toLowerCase() === 'fr-fr') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('fr')) ??
    null
  );
}

export function stopReadingSpeech(): void {
  if (!isReaderSpeechSupported()) return;
  const synth = window.speechSynthesis;
  if (synth.paused) synth.resume();
  if (synth.speaking || synth.pending) {
    synth.cancel();
  }
}

export function pauseReadingSpeech(): void {
  if (!isReaderSpeechSupported()) return;
  if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
    window.speechSynthesis.pause();
  }
}

export function resumeReadingSpeech(): void {
  if (!isReaderSpeechSupported()) return;
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
}

export function speakFrenchText(text: string, speed: ReadSpeed = 1.0, onEnd?: () => void): boolean {
  if (!isReaderSpeechSupported()) return false;
  stopReadingSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'fr-FR';
  utterance.rate = speed;
  utterance.pitch = 1.0;
  const voice = selectFrenchVoice();
  if (voice) utterance.voice = voice;
  if (onEnd) {
    utterance.onend = () => onEnd();
    utterance.onerror = () => onEnd();
  }
  window.speechSynthesis.speak(utterance);
  return true;
}

export interface PassagePlayCallbacks {
  onSentenceStart: (sentenceId: string) => void;
  onFinish: () => void;
  onError: () => void;
}

/**
 * Plays a list of sentences starting at `startIndex` (or only a single sentence
 * when `singleOnly` is true). Returns a cancel callback.
 */
export function playSentenceRange(
  sentences: readonly ReadingSentence[],
  startIndex: number,
  speed: ReadSpeed,
  singleOnly: boolean,
  callbacks: PassagePlayCallbacks,
): () => void {
  if (!isReaderSpeechSupported() || startIndex < 0 || startIndex >= sentences.length) {
    callbacks.onFinish();
    return () => {};
  }

  let cancelled = false;

  const speakAt = (idx: number) => {
    if (cancelled) return;
    if (idx >= sentences.length) {
      callbacks.onFinish();
      return;
    }

    const sentence = sentences[idx];
    const utterance = new SpeechSynthesisUtterance(sentence.fr);
    utterance.lang = 'fr-FR';
    utterance.rate = speed;
    utterance.pitch = 1.0;
    const voice = selectFrenchVoice();
    if (voice) utterance.voice = voice;

    callbacks.onSentenceStart(sentence.id);

    utterance.onend = () => {
      if (cancelled) return;
      if (singleOnly) {
        callbacks.onFinish();
      } else {
        speakAt(idx + 1);
      }
    };

    utterance.onerror = (e) => {
      if (cancelled) return;
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      callbacks.onError();
    };

    window.speechSynthesis.speak(utterance);
  };

  stopReadingSpeech();
  speakAt(startIndex);

  return () => {
    cancelled = true;
    stopReadingSpeech();
  };
}
