import { TTS } from '../../../services/tts/ttsService';

export function isAudioSupported(): boolean {
  return TTS.isSupported();
}

export function stopFrenchAudio(): void {
  if (typeof window === 'undefined') return;
  TTS.stop();
}

export async function speakFrenchText(
  text: string,
  options?: { rate?: number },
): Promise<void> {
  if (typeof window === 'undefined' || !TTS.isSupported()) return;
  try {
    await TTS.speak(text, { rate: options?.rate ?? 0.92, pitch: 1 });
  } catch {
    // Gracefully ignore missing browser TTS voices or interrupted speech.
  }
}
