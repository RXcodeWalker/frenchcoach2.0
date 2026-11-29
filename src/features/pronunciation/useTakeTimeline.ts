import { useCallback, useEffect, useRef, useState } from 'react';
import type { TakeMeta } from '../../domain/pronunciation/lab/takeTimeline';
import { subscribeTakeTimeline, timelineStatus } from '../../services/takeTimeline/takeStore';

export interface TakeTimelineState {
  /** False until the first read has finished. */
  ready: boolean;
  takes: TakeMeta[];
  /** The browser cleared recordings this device had kept. */
  evicted: boolean;
}

const INITIAL: TakeTimelineState = { ready: false, takes: [], evicted: false };

/** The signed-in account's kept takes, re-read whenever one is kept or deleted. Empty for a guest. */
export function useTakeTimeline(): TakeTimelineState {
  const [state, setState] = useState<TakeTimelineState>(INITIAL);
  const alive = useRef(true);
  const seq = useRef(0);

  const reload = useCallback(() => {
    const mine = ++seq.current;
    void timelineStatus()
      .then((status) => {
        if (alive.current && mine === seq.current) setState({ ready: true, ...status });
      })
      .catch(() => {
        if (alive.current && mine === seq.current) setState({ ready: true, takes: [], evicted: false });
      });
  }, []);

  useEffect(() => {
    alive.current = true;
    reload();
    const off = subscribeTakeTimeline(reload);
    return () => {
      alive.current = false;
      off();
    };
  }, [reload]);

  return state;
}
