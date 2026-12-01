// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { FS, VOWELS, synthUtterance } from '../../../../domain/pronunciation/dsp/__tests__/synth';
import { AudioTooShortError } from '../../../../domain/pronunciation/audioNormalizer';

function say(shift = 0): Float32Array {
  const seg = (v: keyof typeof VOWELS) => ({ durS: 0.3, formants: [...VOWELS[v]] });
  return Float32Array.from(
    synthUtterance([{ durS: 0.2, formants: [], silent: true }, seg('i'), seg('a'), seg('u'), { durS: 0.2, formants: [], silent: true }], (t) =>
      (t < 0.6 ? 130 + 60 * t : 166 - 80 * (t - 0.6)) * 2 ** (shift / 12),
    ),
  );
}

const telemetry = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('../../../../services/telemetry/telemetryService', () => ({ track: telemetry.track }));
const src = vi.hoisted(() => ({ native: null as Float32Array | null, take: null as Float32Array | null, takeError: null as Error | null }));
vi.mock('../melodyAudio', () => ({
  loadNativeSamples: vi.fn(async () => src.native),
  takeSamples: vi.fn(async () => {
    if (src.takeError) throw src.takeError;
    return src.take;
  }),
}));

import { TakeMelody } from '../TakeMelody';
import { NATIVE_MISSING, TAKE_TOO_SHORT, TAKE_UNCLEAR } from '../melodyCopy';

const BLOB = new Blob(['x'], { type: 'audio/wav' });

beforeEach(() => {
  src.native = say();
  src.take = say(6);
  src.takeError = null;
});
afterEach(() => {
  cleanup();
  telemetry.track.mockClear();
});

const learnerPaths = () => screen.getByTestId('melody-learner').querySelectorAll('path').length;

describe('TakeMelody (the Lab Compare step)', () => {
  it('draws the existing take over the native reading, with one property-free event and no recorder', async () => {
    render(<TakeMelody sentence="Je vais au cinéma." take={BLOB} />);
    await screen.findByTestId('melody-chart');
    await waitFor(() => expect(learnerPaths()).toBeGreaterThan(0));
    expect(screen.queryByRole('button', { name: /Tap and say/ })).toBeNull();
    expect(telemetry.track).toHaveBeenCalledWith({ name: 'melody_mirror_take', props: {} });
  });

  it('says so when the sentence has no native recording', async () => {
    src.native = null;
    render(<TakeMelody sentence="Une phrase écrite par l’IA." take={BLOB} />);
    expect(await screen.findByText(NATIVE_MISSING)).toBeTruthy();
  });

  it('an unclear take shows the native line only, with a note about the recording', async () => {
    src.take = new Float32Array(FS * 2);
    render(<TakeMelody sentence="Je vais au cinéma." take={BLOB} />);
    expect(await screen.findByText(TAKE_UNCLEAR)).toBeTruthy();
    expect(learnerPaths()).toBe(0);
    expect(telemetry.track).not.toHaveBeenCalled();
  });

  it('a take too short to read still shows the native line', async () => {
    src.takeError = new AudioTooShortError(0.1);
    render(<TakeMelody sentence="Je vais au cinéma." take={BLOB} />);
    expect(await screen.findByText(TAKE_TOO_SHORT)).toBeTruthy();
    expect(screen.getByTestId('melody-native').querySelectorAll('path').length).toBeGreaterThan(0);
  });
});
