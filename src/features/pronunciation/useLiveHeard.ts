import { useCallback, useEffect, useRef, useState } from 'react';
import { useMicSilence } from '../../services/sound/useSfx';

/**
 * What the browser's own recogniser (`SpeechRecognition`, fr-FR) hears while
 * the learner speaks along (Shadow-along, docs/plans/shadow-along.md §6).
 *
 * Deliberately NOT `useRecording`: nothing is recorded, uploaded or kept — only
 * the text so far (interim included) is held in React state, so a screen can
 * light the words it matches. No paid API and none of our servers: Chrome (and
 * the Android app's Chrome) runs the recogniser itself. Where it does not exist
 * (iOS Safari, Firefox) `supported` is false and the screen hides the mic.
 *
 * Callbacks are generation-guarded like `useRecording`'s: a stale recogniser's
 * late `onresult`/`onend` never touches a newer take. A mic that is open holds
 * the sound effects silent (`useMicSilence`), so a cue can't land in the text.
 */

interface RecognitionAlternative { transcript: string }
interface RecognitionResult { length: number; [index: number]: RecognitionAlternative }
interface RecognitionResultList { length: number; [index: number]: RecognitionResult }
interface RecognitionEvent extends Event { results: RecognitionResultList }
interface RecognitionErrorEvent extends Event { error: string }
interface Recognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

/** The recogniser this browser has, or null. Looked up at call time so tests can stub it. */
export function speechRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type LiveHeardError = 'denied' | 'offline' | 'unavailable';

export interface LiveHeard {
  supported: boolean;
  listening: boolean;
  /** Everything heard this turn, interim included. Empty before anything is heard. */
  heard: string;
  error: LiveHeardError | null;
  /** Opens the mic. Returns false (and opens nothing) when blocked or unsupported. */
  start: () => boolean;
  stop: () => void;
}

export function useLiveHeard(blocked = false): LiveHeard {
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [error, setError] = useState<LiveHeardError | null>(null);
  const generation = useRef(0);
  const recog = useRef<Recognition | null>(null);
  useMicSilence(listening);

  const close = useCallback(() => {
    generation.current += 1;
    const r = recog.current;
    recog.current = null;
    if (r) {
      r.onresult = null;
      r.onerror = null;
      r.onend = null;
      try {
        r.abort();
      } catch {
        // already stopped
      }
    }
  }, []);

  const start = useCallback((): boolean => {
    const Ctor = speechRecognitionCtor();
    if (blocked || !Ctor) return false;
    close();
    const mine = generation.current;
    setHeard('');
    setError(null);
    const r = new Ctor();
    r.lang = 'fr-FR';
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      if (mine !== generation.current) return;
      const parts: string[] = [];
      for (let i = 0; i < e.results.length; i++) parts.push(e.results[i][0]?.transcript ?? '');
      setHeard(parts.join(' ').replace(/\s+/g, ' ').trim());
    };
    r.onerror = (e) => {
      if (mine !== generation.current) return;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setError('denied');
      else if (e.error === 'network') setError('offline');
      else if (e.error === 'audio-capture' || e.error === 'language-not-supported') setError('unavailable');
      // 'no-speech' and 'aborted' are ordinary: the take just ends.
    };
    r.onend = () => {
      if (mine !== generation.current) return;
      recog.current = null;
      setListening(false);
    };
    recog.current = r;
    try {
      r.start();
    } catch {
      recog.current = null;
      setError('unavailable');
      return false;
    }
    setListening(true);
    return true;
  }, [blocked, close]);

  const stop = useCallback(() => {
    const r = recog.current;
    if (!r) return;
    // stop() (not abort) lets the recogniser deliver its last result; onend then closes the take.
    try {
      r.stop();
    } catch {
      close();
      setListening(false);
    }
  }, [close]);

  useEffect(() => close, [close]);

  return { supported: speechRecognitionCtor() !== null, listening, heard, error, start, stop };
}
