import { useCallback, useEffect, useRef, useState } from 'react';
import { getRecordedDurationMs, getRecordedPositionMs } from '../../services/tts/recordedVoice';
import { activeWordAt, HIGHLIGHT_LEAD_MS, type WordTimings } from '../../services/tts/wordTimings';

/**
 * The moving highlight for Shadow-along (docs/plans/shadow-along.md §6).
 *
 *  - `active`: the word the recording is saying now, read from the shared
 *    <audio> element's own clock on every animation frame (`timeupdate` fires
 *    ~4 times a second, far too coarse for ~100 ms). Media time, so a slower
 *    playback rate needs no maths. `-1` when no recording is the current sound
 *    (a browser voice is reading, or nothing is playing).
 *  - `progress`: 0–1 through the recording, for a line with no timings.
 *  - `pace`: a silent cursor that walks the same timings in real time while the
 *    learner speaks, so they can keep pace. It never says anything about what
 *    was heard.
 *
 * Without timings `active` and `pace` stay -1.
 */
export interface WordHighlight {
  active: number;
  pace: number;
  progress: number;
  beginPlayback: () => void;
  endPlayback: () => void;
  beginPace: (rate: number) => void;
  endPace: () => void;
}

const raf = (cb: () => void): number =>
  typeof requestAnimationFrame === 'function' ? requestAnimationFrame(cb) : (setTimeout(cb, 16) as unknown as number);
const caf = (id: number): void => {
  if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(id);
  else clearTimeout(id);
};

export function useWordHighlight(timings: WordTimings | null): WordHighlight {
  const [active, setActive] = useState(-1);
  const [pace, setPace] = useState(-1);
  const [progress, setProgress] = useState(0);
  const timingsRef = useRef(timings);
  timingsRef.current = timings;
  const playFrame = useRef<number | null>(null);
  const paceFrame = useRef<number | null>(null);

  const endPlayback = useCallback(() => {
    if (playFrame.current !== null) caf(playFrame.current);
    playFrame.current = null;
    setActive(-1);
    setProgress(0);
  }, []);

  const beginPlayback = useCallback(() => {
    if (playFrame.current !== null) caf(playFrame.current);
    const tick = () => {
      const ms = getRecordedPositionMs();
      const t = timingsRef.current;
      if (ms === null) {
        setActive(-1);
        setProgress(0);
      } else {
        if (t) setActive(activeWordAt(t, ms + HIGHLIGHT_LEAD_MS));
        const dur = getRecordedDurationMs() ?? t?.dur ?? null;
        setProgress(dur ? Math.min(1, Math.max(0, ms / dur)) : 0);
      }
      playFrame.current = raf(tick);
    };
    playFrame.current = raf(tick);
  }, []);

  const endPace = useCallback(() => {
    if (paceFrame.current !== null) caf(paceFrame.current);
    paceFrame.current = null;
    setPace(-1);
  }, []);

  const beginPace = useCallback((rate: number) => {
    if (paceFrame.current !== null) caf(paceFrame.current);
    const started = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const tick = () => {
      const t = timingsRef.current;
      if (t) {
        const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
        setPace(activeWordAt(t, (now - started) * rate));
      }
      paceFrame.current = raf(tick);
    };
    paceFrame.current = raf(tick);
  }, []);

  useEffect(
    () => () => {
      if (playFrame.current !== null) caf(playFrame.current);
      if (paceFrame.current !== null) caf(paceFrame.current);
    },
    [],
  );

  return { active, pace, progress, beginPlayback, endPlayback, beginPace, endPace };
}
