import { useCallback, useEffect, useRef, useState } from 'react';
import { useMicSilence } from '../../services/sound/useSfx';

/**
 * The phone's French speech recogniser for a "say it" question. Browser speech recognition
 * (Chrome/Android, Safari/iOS) — nothing is recorded or uploaded by this app; the recogniser's
 * text is what gets sent and marked. Up to five alternatives are kept: the server accepts the
 * answer if any of them matches, which forgives a recogniser that mishears one word.
 *
 * Callbacks are generation-guarded (as in useRecording): a stale recogniser's late `onend`
 * cannot touch a newer attempt.
 */
type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function speechSupported(): boolean {
  return recognitionCtor() !== null;
}

export type SpeechProblem = 'denied' | 'no-speech' | 'network' | 'failed';

export function useSpeech() {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [alternatives, setAlternatives] = useState<string[]>([]);
  const [problem, setProblem] = useState<SpeechProblem | null>(null);
  const recRef = useRef<Recognition | null>(null);
  const generation = useRef(0);

  useMicSilence(listening);

  const stop = useCallback(() => {
    recRef.current?.stop();
  }, []);

  const reset = useCallback(() => {
    generation.current += 1;
    recRef.current?.abort();
    recRef.current = null;
    setListening(false);
    setInterim('');
    setAlternatives([]);
    setProblem(null);
  }, []);

  const start = useCallback(() => {
    const Ctor = recognitionCtor();
    if (!Ctor) {
      setProblem('failed');
      return;
    }
    generation.current += 1;
    const gen = generation.current;
    recRef.current?.abort();
    const rec = new Ctor();
    rec.lang = 'fr-FR';
    rec.interimResults = true;
    rec.maxAlternatives = 5;
    rec.continuous = false;
    rec.onresult = (e) => {
      if (gen !== generation.current) return;
      const results = Array.from(e.results);
      const finals = results.filter((r) => r.isFinal);
      if (finals.length > 0) {
        // One utterance: join the final results' best guesses, and keep the first result's alternatives.
        const best = finals.map((r) => r[0]?.transcript ?? '').join(' ').trim();
        const alts = finals.length === 1 ? Array.from(finals[0]).map((a) => a.transcript.trim()) : [best];
        setAlternatives([...new Set([best, ...alts].filter(Boolean))].slice(0, 5));
        setInterim('');
      } else {
        setInterim(results.map((r) => r[0]?.transcript ?? '').join(' ').trim());
      }
    };
    rec.onerror = (e) => {
      if (gen !== generation.current) return;
      setProblem(
        e.error === 'not-allowed' || e.error === 'service-not-allowed'
          ? 'denied'
          : e.error === 'no-speech' || e.error === 'aborted'
            ? 'no-speech'
            : e.error === 'network'
              ? 'network'
              : 'failed',
      );
    };
    rec.onend = () => {
      if (gen !== generation.current) return;
      setListening(false);
      recRef.current = null;
    };
    recRef.current = rec;
    setAlternatives([]);
    setInterim('');
    setProblem(null);
    try {
      rec.start();
      setListening(true);
    } catch {
      setProblem('failed');
      setListening(false);
    }
  }, []);

  useEffect(
    () => () => {
      generation.current += 1;
      recRef.current?.abort();
    },
    [],
  );

  return { listening, interim, alternatives, problem, start, stop, reset };
}
