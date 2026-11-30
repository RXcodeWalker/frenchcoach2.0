/**
 * Audio in for Melody Mirror, as 16 kHz mono samples (the DSP's one input).
 *
 *  - The native reading is Henri's recording of the sentence, fetched from the
 *    public `tts-audio` bucket at the URL `recordedLineUrl` builds (the service
 *    worker fetches it with CORS and keeps it, so it is readable here and works
 *    offline once played). Only an existing recording is used — never the
 *    browser voice (it can't be analysed) and never `/api/native-voice`
 *    (owner Q7: Melody Mirror records nothing on demand).
 *  - The learner's take is decoded on the device. Nothing is uploaded or stored.
 */

import { normalizeToWav16kMono, readWavPcm16Mono } from '../../../domain/pronunciation/audioNormalizer';
import { VOICE_DSP_CONFIG } from '../../../domain/pronunciation/dsp/config';
import { recordedLineUrl, recordedVoicesEnabled } from '../../../services/tts/recordedVoice';

/** Longest native line decoded (a sentence is a few seconds). */
const NATIVE_MAX_SECONDS = 30;

async function toSamples(blob: Blob, maxSeconds: number): Promise<Float32Array> {
  const wav = await normalizeToWav16kMono(blob, { maxSeconds });
  const { samples } = await readWavPcm16Mono(wav.blob);
  return samples;
}

const nativeCache = new Map<string, Promise<Float32Array | null>>();

/** The native reading of `text`, or null when it has no recording (or it can't be fetched or decoded). */
export function loadNativeSamples(text: string): Promise<Float32Array | null> {
  const key = text.trim();
  const cached = nativeCache.get(key);
  if (cached) return cached;
  const promise = (async () => {
    if (!recordedVoicesEnabled()) return null;
    const url = await recordedLineUrl(key);
    if (!url) return null;
    const res = await fetch(url, { credentials: 'omit' });
    if (!res.ok) return null;
    return toSamples(await res.blob(), NATIVE_MAX_SECONDS);
  })().catch(() => null);
  // A miss is not remembered: the line may be recorded later, or the network may come back.
  promise.then((v) => {
    if (v === null) nativeCache.delete(key);
  });
  nativeCache.set(key, promise);
  return promise;
}

/** The learner's take as samples; throws `AudioTooShortError` for a very short take. */
export function takeSamples(blob: Blob): Promise<Float32Array> {
  return toSamples(blob, VOICE_DSP_CONFIG.melody.maxTakeSeconds + 5);
}
