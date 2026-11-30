import { useCallback } from 'react';
import { useOptionalAuth } from '../../context/AuthContext';
import { keepTake } from '../../services/takeTimeline/takeStore';
import { checkableAudio, type RecordedAudio } from '../recording/useAudioBlobRecorder';
import { canDecodeClip } from './audio/clipPlayer';

/**
 * Which audio of a take is worth keeping for "then and now": the compact
 * recording when this browser can decode it back (about a tenth of the size),
 * else the WAV that `captureWav` always builds. Null when nothing playable.
 */
export async function audioToKeep(captured: RecordedAudio): Promise<Blob | null> {
  if (captured.blob.size > 0 && (await canDecodeClip(captured.blob))) return captured.blob;
  const fallback = checkableAudio(captured);
  return fallback.size > 0 && (await canDecodeClip(fallback)) ? fallback : null;
}

/**
 * Keeps an ACCEPTED scripted sentence take (never a refused one, never a word
 * drill) for the learner's "then and now" view. Fire and forget: it never
 * delays or breaks practice, and it stores nothing for a guest
 * (`takeStore.keepTake`) or for an account still waiting for guardian consent.
 * The record controls it is called after are already behind `SpeakingConsentGate`;
 * the `pending` check is the defence in depth behind that gate.
 */
export function useKeepTimelineTake(): (sentence: string, captured: RecordedAudio) => void {
  const consentStatus = useOptionalAuth()?.consentStatus;
  return useCallback(
    (sentence, captured) => {
      if (consentStatus === 'pending') return;
      void audioToKeep(captured)
        .then((audio) => (audio ? keepTake({ text: sentence, audio }) : false))
        .catch(() => false);
    },
    [consentStatus],
  );
}
