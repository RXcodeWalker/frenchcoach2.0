import { useEffect, useState } from 'react';
import type { MelodyView } from '../../../domain/pronunciation/melody/types';
import type { VoiceAnalysis } from '../../../domain/pronunciation/melody/buildMelody';
import { loadMelodyEngine, type MelodyEngine } from './loadMelody';
import { loadNativeSamples } from './melodyAudio';

/**
 * The native side of Melody Mirror, shared by the standalone view and the
 * Lab's Compare step: loads the engine lazily, fetches Henri's existing
 * recording of `sentence` and analyses it. `retry()` tries again after a
 * failed engine download.
 */

export type NativeMelodyState =
  | { kind: 'loading' }
  | { kind: 'missing' }
  | { kind: 'failed' }
  | { kind: 'ready'; engine: MelodyEngine; analysis: VoiceAnalysis; view: MelodyView };

export function useNativeMelody(sentence: string): { native: NativeMelodyState; retry: () => void } {
  const [native, setNative] = useState<NativeMelodyState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setNative({ kind: 'loading' });
    Promise.all([loadMelodyEngine(), loadNativeSamples(sentence)])
      .then(([engine, samples]) => {
        if (cancelled) return;
        const analysis = samples ? engine.analyseVoice(samples) : null;
        const view = analysis ? engine.nativeMelody(analysis) : null;
        setNative(analysis && view ? { kind: 'ready', engine, analysis, view } : { kind: 'missing' });
      })
      .catch(() => {
        if (!cancelled) setNative({ kind: 'failed' });
      });
    return () => {
      cancelled = true;
    };
  }, [sentence, attempt]);

  return { native, retry: () => setAttempt((n) => n + 1) };
}
