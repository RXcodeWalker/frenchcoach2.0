// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { FS, VOWELS, synthUtterance } from '../../../../domain/pronunciation/dsp/__tests__/synth';
import { AudioTooShortError } from '../../../../domain/pronunciation/audioNormalizer';

/** A short "sentence": silence, three vowels with a rise-fall, silence. */
function say(shift = 0): Float32Array {
  const seg = (v: keyof typeof VOWELS) => ({ durS: 0.3, formants: [...VOWELS[v]] });
  return Float32Array.from(
    synthUtterance([{ durS: 0.2, formants: [], silent: true }, seg('i'), seg('a'), seg('u'), { durS: 0.2, formants: [], silent: true }], (t) =>
      (t < 0.6 ? 130 + 60 * t : 166 - 80 * (t - 0.6)) * 2 ** (shift / 12),
    ),
  );
}

const auth = vi.hoisted(() => ({ consentStatus: 'unknown' as string }));
vi.mock('../../../../context/AuthContext', () => ({ useAuth: () => ({ consentStatus: auth.consentStatus }) }));
vi.mock('../../../../components/GuardianConsentNotice', () => ({ GuardianConsentNotice: () => <p>Waiting for your parent/guardian's OK</p> }));
const telemetry = vi.hoisted(() => ({ track: vi.fn() }));
vi.mock('../../../../services/telemetry/telemetryService', () => ({ track: telemetry.track }));
const audio = vi.hoisted(() => ({
  playClip: vi.fn(async () => true),
  stopClip: vi.fn(),
  playNative: vi.fn(async () => 'recorded'),
  stopNative: vi.fn(),
}));
vi.mock('../../audio/clipPlayer', () => ({ playClip: audio.playClip, stopClip: audio.stopClip }));
vi.mock('../../audio/nativeVoice', () => ({ playNative: audio.playNative, stopNative: audio.stopNative }));
const src = vi.hoisted(() => ({
  native: null as Float32Array | null,
  take: null as Float32Array | null,
  takeError: null as Error | null,
}));
vi.mock('../melodyAudio', () => ({
  loadNativeSamples: vi.fn(async () => src.native),
  takeSamples: vi.fn(async () => {
    if (src.takeError) throw src.takeError;
    return src.take;
  }),
}));
const BLOB = new Blob(['x'], { type: 'audio/wav' });
vi.mock('../../../recording/useAudioBlobRecorder', async () => {
  const { useState } = await import('react');
  return {
    checkableAudio: (r: { blob: Blob }) => r.blob,
    useAudioBlobRecorder: () => {
      const [isRecording, setRecording] = useState(false);
      return {
        isRecording,
        waveData: [],
        micLevel: { levelRef: { current: 0 }, levelsRef: { current: new Float32Array(40) }, isActiveRef: { current: false } },
        start: async () => setRecording(true),
        stop: async () => {
          setRecording(false);
          return { blob: BLOB, url: 'blob:x', waveSnapshot: [] };
        },
      };
    },
  };
});

import { MelodyMirror } from '../MelodyMirror';
import { NATIVE_MISSING, TAKE_TOO_SHORT, TAKE_UNCLEAR } from '../melodyCopy';

beforeEach(() => {
  auth.consentStatus = 'unknown';
  src.native = say();
  src.take = say(6);
  src.takeError = null;
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} }),
  });
});
afterEach(() => {
  cleanup();
  telemetry.track.mockClear();
  Object.values(audio).forEach((m) => m.mockClear());
});

async function click(el: HTMLElement) {
  await act(async () => {
    fireEvent.click(el);
  });
}
async function takeOnce() {
  await click(await screen.findByRole('button', { name: 'Tap and say the sentence' }));
  await click(screen.getByRole('button', { name: 'Stop and check' }));
}
const learnerPaths = () => screen.getByTestId('melody-learner').querySelectorAll('path').length;

describe('MelodyMirror', () => {
  it('draws the native line first, with no learner line and no You/Both', async () => {
    render(<MelodyMirror sentence="Je vais au cinéma." />);
    expect(screen.getByTestId('melody-loading')).toBeTruthy();
    await screen.findByTestId('melody-chart');
    expect(screen.getByTestId('melody-native').querySelectorAll('path').length).toBeGreaterThan(0);
    expect(learnerPaths()).toBe(0);
    expect(screen.queryByTestId('melody-play-you')).toBeNull();
    expect(screen.getByText('Je vais au cinéma.')).toBeTruthy();
  });

  it('draws the take over it, offers You and Both, and sends one property-free event', async () => {
    render(<MelodyMirror sentence="Je vais au cinéma." />);
    await takeOnce();
    await waitFor(() => expect(learnerPaths()).toBeGreaterThan(0));
    expect(screen.getByTestId('melody-play-you')).toBeTruthy();
    expect(screen.getByTestId('melody-play-both')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tap to say it again' })).toBeTruthy();
    expect(telemetry.track).toHaveBeenCalledTimes(1);
    expect(telemetry.track).toHaveBeenCalledWith({ name: 'melody_mirror_take', props: {} });
  });

  it('▶ Both plays the native reading, then the take', async () => {
    render(<MelodyMirror sentence="Je vais au cinéma." />);
    await takeOnce();
    await click(await screen.findByTestId('melody-play-both'));
    await waitFor(() => expect(audio.playClip).toHaveBeenCalledWith(BLOB));
    expect(audio.playNative).toHaveBeenCalledWith('Je vais au cinéma.');
  });

  it('says so when the sentence has no native recording, and offers no mic', async () => {
    src.native = null;
    render(<MelodyMirror sentence="Une phrase sans enregistrement." />);
    expect(await screen.findByText(NATIVE_MISSING)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Tap and say the sentence' })).toBeNull();
  });

  it('an unclear take draws no learner line and says it is about the recording', async () => {
    src.take = new Float32Array(FS * 2);
    render(<MelodyMirror sentence="Je vais au cinéma." />);
    await takeOnce();
    expect(await screen.findByText(TAKE_UNCLEAR)).toBeTruthy();
    expect(learnerPaths()).toBe(0);
    expect(telemetry.track).not.toHaveBeenCalled();
  });

  it('a very short take asks for the whole sentence', async () => {
    src.takeError = new AudioTooShortError(0.1);
    render(<MelodyMirror sentence="Je vais au cinéma." />);
    await takeOnce();
    expect(await screen.findByText(TAKE_TOO_SHORT)).toBeTruthy();
  });

  it('a pending account sees the guardian notice, not a record control', async () => {
    auth.consentStatus = 'pending';
    render(<MelodyMirror sentence="Je vais au cinéma." />);
    await screen.findByTestId('melody-chart');
    expect(screen.getByText("Waiting for your parent/guardian's OK")).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Tap and say the sentence' })).toBeNull();
  });
});
