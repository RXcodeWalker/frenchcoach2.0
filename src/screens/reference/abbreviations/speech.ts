import { TTS } from '../../../services/tts/ttsService';

export function speakFrench(text: string, options: { rate?: number; pitch?: number } = {}): Promise<void> {
  if (typeof window === 'undefined' || !TTS.isSupported()) {
    return Promise.resolve();
  }
  return TTS.speak(text, {
    rate: options.rate ?? 0.92,
    pitch: options.pitch ?? 1.0,
  }).catch(() => {});
}

export function stopFrenchAudio(): void {
  if (typeof window === 'undefined') return;
  TTS.stop();
}
