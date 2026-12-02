import { useEffect, useState } from 'react';
import type { ServerClock } from './clock';

/** Milliseconds left until `iso` on the server's clock, refreshed ten times a second. */
export function useCountdown(clock: ServerClock, iso: string | null | undefined, active = true): number {
  const [left, setLeft] = useState(() => clock.msUntil(iso));
  useEffect(() => {
    setLeft(clock.msUntil(iso));
    if (!active || !iso) return undefined;
    const id = window.setInterval(() => setLeft(clock.msUntil(iso)), 100);
    return () => window.clearInterval(id);
  }, [clock, iso, active]);
  return left;
}

/** Whole seconds shown on a timer: 0.1 s left still reads 1. */
export function secondsLabel(ms: number): number {
  return Math.max(0, Math.ceil(ms / 1000));
}
