/**
 * A tiny real-reducer store for IB UI tests: `useApp` backed by the app's own `reducer`, so a click
 * in the picker really changes `examProgramme` / `ibdpProfile` and the screen re-renders.
 * Wire it with `vi.mock('<path>/context/AppContext', async () => ({ useApp: (await import('<path>/testStore')).useStoreApp }))`
 * and call `await loadReducer()` in `beforeAll`.
 */
import { useSyncExternalStore } from 'react';
import { vi } from 'vitest';

type Reducer = (state: Record<string, unknown>, action: unknown) => Record<string, unknown>;

let reducer: Reducer | null = null;
let state: Record<string, unknown> = {};
const listeners = new Set<() => void>();
export const dispatchLog: unknown[] = [];

export async function loadReducer(): Promise<void> {
  if (reducer) return;
  const actual = await vi.importActual<{ reducer: Reducer }>('../../../context/AppContext');
  reducer = actual.reducer;
}

export function resetStore(initial: Record<string, unknown> = {}): void {
  state = { learnerTrack: 'exam', examProgramme: 'igcse0520', ibdpProfile: null, ...initial };
  dispatchLog.length = 0;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const get = () => state;
const dispatch = (action: unknown) => {
  dispatchLog.push(action);
  if (!reducer) throw new Error('call await loadReducer() in beforeAll');
  state = reducer(state, action);
  listeners.forEach((l) => l());
};

export function useStoreApp() {
  return { state: useSyncExternalStore(subscribe, get) as never, dispatch };
}

export const getStoreState = () => state;
