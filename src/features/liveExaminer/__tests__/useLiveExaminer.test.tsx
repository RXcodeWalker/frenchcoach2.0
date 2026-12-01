// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const level = { current: 0 };
vi.mock('../../recording/useMicLevel', () => ({
  useMicLevel: () => ({ attach: vi.fn(), detach: vi.fn(), takeCapture: () => null, levelsRef: { current: new Float32Array(1) }, levelRef: level, isActiveRef: { current: true } }),
}));

const spoken: string[] = [];
vi.mock('../../../services/tts/ttsService', () => ({
  TTS: {
    isSupported: () => true,
    ensureVoiceReady: () => Promise.resolve(),
    hasFrenchVoice: () => true,
    stop: vi.fn(),
    speak: (text: string) => {
      spoken.push(text);
      return Promise.resolve();
    },
  },
}));

import { useLiveExaminer } from '../useLiveExaminer';

class FakeRecognizer {
  static last: FakeRecognizer | null = null;
  lang = ''; continuous = false; interimResults = false; maxAlternatives = 1;
  onresult: ((e: unknown) => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  onend: (() => void) | null = null;
  constructor() { FakeRecognizer.last = this; }
  start() {}
  stop() {}
  abort() {}
  hear(text: string, isFinal = true) {
    const result = Object.assign([{ transcript: text }], { isFinal });
    this.onresult?.({ resultIndex: 0, results: [result] });
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  spoken.length = 0;
  level.current = 0;
  (window as unknown as { webkitSpeechRecognition: unknown }).webkitSpeechRecognition = FakeRecognizer;
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) },
  });
});
afterEach(() => {
  vi.useRealTimers();
  delete (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
});

const flush = async () => { await act(async () => { await Promise.resolve(); await Promise.resolve(); }); };

describe('useLiveExaminer', () => {
  it('asks, hears "Oui.", and answers "Pourquoi ?" within about a second of silence', async () => {
    const { result } = renderHook(() => useLiveExaminer(['Tu aimes le sport ?', 'Tu as un chat ?'], { bargeIn: false }));
    await act(async () => { await result.current.start(); });
    for (let i = 0; i < 5; i++) await flush();
    expect(spoken).toContain('Tu aimes le sport ?');
    expect(result.current.phase).toBe('listening');

    // The learner says "oui" for 300 ms, then stops.
    level.current = 0.5;
    act(() => FakeRecognizer.last!.hear('oui'));
    await act(async () => { vi.advanceTimersByTime(300); });
    level.current = 0;
    await act(async () => { vi.advanceTimersByTime(1000); });
    for (let i = 0; i < 5; i++) await flush();

    expect(spoken[spoken.length - 1]).toBe('Pourquoi ?');
    expect(result.current.turns[0]).toMatchObject({ answer: 'oui', reaction: { kind: 'yes', action: 'followUp' } });
    expect(result.current.turns[0].decideMs).toBeLessThan(1000);
  });

  it('ignores what the recogniser hears while the examiner is talking', async () => {
    const { result } = renderHook(() => useLiveExaminer(['Tu aimes le sport ?'], { bargeIn: false }));
    let release: () => void = () => {};
    // Hold the first line open so the examiner is "speaking".
    const tts = (await import('../../../services/tts/ttsService')).TTS as unknown as { speak: (t: string) => Promise<void> };
    const original = tts.speak;
    tts.speak = (t: string) => { spoken.push(t); return new Promise<void>((r) => { release = r; }); };
    await act(async () => { await result.current.start(); });
    await flush();
    expect(result.current.phase).toBe('examiner');
    act(() => FakeRecognizer.last!.hear('bonjour on va parler un peu'));
    expect(result.current.caption).toBe('');
    tts.speak = original;
    await act(async () => { release(); });
  });
});
