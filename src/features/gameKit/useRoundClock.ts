import { useEffect, useRef } from 'react';

/** How often the clock is stepped. The elapsed time is measured, so this only sets how smooth the numbers look. */
const STEP_MS = 200;

/**
 * Calls `onTick(elapsedMs)` about five times a second while `running`. Time a
 * hidden tab spends away is never counted: the round does not cost the
 * learner a second they could not see.
 */
export function useRoundClock(running: boolean, onTick: (elapsedMs: number) => void): void {
  const latest = useRef(onTick);
  latest.current = onTick;
  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      if (!document.hidden) latest.current(now - last);
      last = now;
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, [running]);
}
