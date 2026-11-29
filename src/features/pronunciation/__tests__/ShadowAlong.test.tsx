// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const audio = vi.hoisted(() => ({
  playNative: vi.fn<(text: unknown, opts?: unknown) => Promise<string>>(async () => 'recorded'),
  stopNative: vi.fn(),
}));
vi.mock('../audio/nativeVoice', () => ({ playNative: audio.playNative, stopNative: audio.stopNative }));
vi.mock('../audio/clipPlayer', () => ({ stopClip: vi.fn(), playClip: vi.fn() }));
const pos = vi.hoisted(() => ({ ms: null as number | null, dur: 3000 as number | null }));
vi.mock('../../../services/tts/recordedVoice', () => ({
  getRecordedPositionMs: () => pos.ms,
  getRecordedDurationMs: () => pos.dur,
}));
const timingsMock = vi.hoisted(() => ({ value: null as unknown }));
vi.mock('../../../services/tts/wordTimingsLoader', () => ({ loadWordTimings: async () => timingsMock.value }));
const trackMock = vi.fn();
vi.mock('../../../services/telemetry/telemetryService', () => ({ track: (...a: unknown[]) => trackMock(...a), captureError: vi.fn() }));
const assessMock = vi.fn();
vi.mock('../../../services/pronunciation/pronunciationClient', () => ({ assessPronunciation: (...a: unknown[]) => assessMock(...a) }));
const auth = vi.hoisted(() => ({ consentStatus: 'unknown' as string }));
vi.mock('../../../context/AuthContext', () => ({ useAuth: () => ({ consentStatus: auth.consentStatus }) }));
vi.mock('../../../components/GuardianConsentNotice', () => ({ GuardianConsentNotice: () => <p>Waiting for your parent/guardian</p> }));

import { ShadowAlong } from '../ShadowAlong';

// ── A controllable animation-frame clock and recogniser ─────────────────────────
let frames: Array<() => void> = [];
async function frame() {
  const run = frames;
  frames = [];
  await act(async () => {
    run.forEach((cb) => cb());
  });
}

class FakeRecognition {
  static instances: FakeRecognition[] = [];
  lang = '';
  continuous = false;
  interimResults = false;
  maxAlternatives = 1;
  onresult: ((e: unknown) => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  onend: (() => void) | null = null;
  started = false;
  constructor() {
    FakeRecognition.instances.push(this);
  }
  start() {
    this.started = true;
  }
  stop() {
    this.onend?.();
  }
  abort() {}
  say(...texts: string[]) {
    this.onresult?.({ results: texts.map((t) => [{ transcript: t }]) });
  }
}

const SENTENCE = "Je m'appelle Léa et j'habite à Paris.";
const TIMINGS = {
  v: 1,
  by: 'test',
  n: 7,
  dur: 3000,
  w: [[100, 300], [350, 800], [850, 1100], [1150, 1250], [1300, 1800], [1850, 1950], [2000, 2600]],
};

beforeEach(() => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} }),
  });
  vi.stubGlobal('requestAnimationFrame', (cb: () => void) => frames.push(cb));
  vi.stubGlobal('cancelAnimationFrame', () => {
    frames = [];
  });
  (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition = FakeRecognition;
  FakeRecognition.instances = [];
  frames = [];
  pos.ms = null;
  timingsMock.value = TIMINGS;
  auth.consentStatus = 'unknown';
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition;
  audio.playNative.mockReset();
  audio.playNative.mockImplementation(async () => 'recorded');
  trackMock.mockReset();
  assessMock.mockReset();
});

async function mount(onDone = vi.fn()) {
  const view = render(<ShadowAlong sentence={SENTENCE} onDone={onDone} />);
  await act(async () => {}); // timings load
  return { ...view, onDone };
}

/** Starts "Listen" and leaves the native play pending so the highlight loop runs. */
async function startListening() {
  let finish: (r: string) => void = () => {};
  audio.playNative.mockImplementationOnce(() => new Promise<string>((resolve) => (finish = resolve)));
  await act(async () => {
    fireEvent.click(screen.getByTestId('shadow-listen'));
  });
  return async () => {
    await act(async () => finish('recorded'));
  };
}

const now = (i: number) => screen.getByTestId(`shadow-word-${i}`).getAttribute('data-now') === 'true';
const caught = (i: number) => screen.getByTestId(`shadow-word-${i}`).getAttribute('data-caught') === 'true';

describe('ShadowAlong — Listen with word timings', () => {
  it('moves the highlight with the recording, word by word', async () => {
    await mount();
    await startListening();
    for (const [ms, expected] of [[50, -1], [100, 0], [320, 0], [350, 1], [900, 2], [1160, 3], [2050, 6]] as const) {
      pos.ms = ms;
      await frame();
      const lit = [0, 1, 2, 3, 4, 5, 6].filter(now);
      expect(lit).toEqual(expected === -1 ? [] : [expected]);
    }
  });

  it('is on a word within one frame (16 ms) of its start — well inside the ~100 ms budget', async () => {
    await mount();
    await startListening();
    const firstLit = new Map<number, number>();
    for (let ms = 0; ms <= 2700; ms += 16) {
      pos.ms = ms;
      await frame();
      for (let i = 0; i < 7; i++) if (now(i) && !firstLit.has(i)) firstLit.set(i, ms);
    }
    TIMINGS.w.forEach(([start], i) => {
      const at = firstLit.get(i)!;
      expect(at).toBeGreaterThanOrEqual(start);
      expect(at - start).toBeLessThanOrEqual(16);
    });
  });

  it('clears the highlight when the recording ends', async () => {
    await mount();
    const end = await startListening();
    pos.ms = 400;
    await frame();
    expect(now(1)).toBe(true);
    await end();
    expect([0, 1, 2, 3, 4, 5, 6].some(now)).toBe(false);
  });

  it('does not highlight while a browser voice (no recording position) is reading', async () => {
    await mount();
    await startListening();
    pos.ms = null;
    await frame();
    expect([0, 1, 2, 3, 4, 5, 6].some(now)).toBe(false);
  });

  it('plays the recording at the chosen speed, never asking to synthesise', async () => {
    await mount();
    await startListening();
    expect(audio.playNative).toHaveBeenCalledWith(SENTENCE, expect.objectContaining({ speed: expect.any(Number) }));
    expect(audio.playNative).not.toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ synthesize: true }));
  });
});

describe('ShadowAlong — speaking along', () => {
  it('opens a fr-FR recogniser and lights the words it hears, in order, without any verdict', async () => {
    await mount();
    await act(async () => {
      fireEvent.click(screen.getByTestId('shadow-speak'));
    });
    const r = FakeRecognition.instances[0];
    expect(r.started).toBe(true);
    expect(r.lang).toBe('fr-FR');
    expect(r.interimResults).toBe(true);
    await act(async () => r.say("je m'appelle"));
    expect([0, 1, 2, 3, 4, 5, 6].filter(caught)).toEqual([0, 1]);
    await act(async () => r.say("je m'appelle", 'léa et'));
    expect([0, 1, 2, 3, 4, 5, 6].filter(caught)).toEqual([0, 1, 2, 3]);
    expect(screen.getByTestId('shadow-word-4').textContent).toBe("j'habite");
    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/wrong|incorrect|mistake|score|grade|mark\b|band|\d+ of \d+/i);
  });

  it('keeps a word lit when the recogniser revises its text, and clears for a new take', async () => {
    await mount();
    await act(async () => {
      fireEvent.click(screen.getByTestId('shadow-speak'));
    });
    const r = FakeRecognition.instances[0];
    await act(async () => r.say('je'));
    await act(async () => r.say('jeu'));
    expect(caught(0)).toBe(true);
    await act(async () => {
      fireEvent.click(screen.getByTestId('shadow-stop'));
    });
    await act(async () => {
      fireEvent.click(screen.getByTestId('shadow-speak'));
    });
    expect(caught(0)).toBe(false);
  });

  it('stops the recording playing before it opens the mic', async () => {
    await mount();
    await act(async () => {
      fireEvent.click(screen.getByTestId('shadow-speak'));
    });
    expect(audio.stopNative).toHaveBeenCalled();
  });

  it('walks a silent pacing cursor through the timings while the mic is open', async () => {
    const perf = vi.spyOn(performance, 'now');
    perf.mockReturnValue(1000);
    await mount();
    await act(async () => {
      fireEvent.click(screen.getByTestId('shadow-speak'));
    });
    perf.mockReturnValue(1000 + 900);
    await frame();
    expect(screen.getByTestId('shadow-word-2').getAttribute('data-pace')).toBe('true');
    perf.mockRestore();
  });

  it('asks nothing of any server or paid service', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    await mount();
    await act(async () => {
      fireEvent.click(screen.getByTestId('shadow-speak'));
    });
    await act(async () => FakeRecognition.instances[0].say(SENTENCE));
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(assessMock).not.toHaveBeenCalled();
  });
});

describe('ShadowAlong — fallbacks', () => {
  it('a line with no timings: says so, shows a progress bar, still lights spoken words', async () => {
    timingsMock.value = null;
    await mount();
    expect(screen.getByTestId('shadow-no-timings')).toBeTruthy();
    await startListening();
    pos.ms = 1500;
    await frame();
    expect(screen.getByTestId('shadow-progress')).toBeTruthy();
    expect([0, 1, 2, 3, 4, 5, 6].some(now)).toBe(false);
    await act(async () => {
      fireEvent.click(screen.getByTestId('shadow-speak'));
    });
    await act(async () => FakeRecognition.instances[0].say('je'));
    expect(caught(0)).toBe(true);
  });

  it('no recogniser: no mic control, an honest note, Listen still there', async () => {
    delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition;
    await mount();
    expect(screen.queryByTestId('shadow-speak')).toBeNull();
    expect(screen.getByTestId('shadow-unsupported').textContent).toMatch(/Chrome/);
    expect(screen.getByTestId('shadow-listen')).toBeTruthy();
  });

  it('a blocked mic says so, kindly', async () => {
    await mount();
    await act(async () => {
      fireEvent.click(screen.getByTestId('shadow-speak'));
    });
    await act(async () => FakeRecognition.instances[0].onerror?.({ error: 'not-allowed' }));
    expect(screen.getByTestId('shadow-error').textContent).toMatch(/blocked/);
  });

  it('no native audio on the device: says so and does not open the mic', async () => {
    audio.playNative.mockResolvedValueOnce('unavailable');
    await mount();
    await act(async () => {
      fireEvent.click(screen.getByTestId('shadow-listen'));
    });
    expect(document.body.textContent).toMatch(/Native audio isn’t available/);
    expect((screen.getByTestId('shadow-speak') as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('ShadowAlong — consent, telemetry and isolation', () => {
  it('an under-13 account waiting for a guardian gets the notice instead of the mic control', async () => {
    auth.consentStatus = 'pending';
    await mount();
    expect(screen.getByText(/parent\/guardian/)).toBeTruthy();
    expect(screen.queryByTestId('shadow-speak')).toBeNull();
    expect(FakeRecognition.instances).toHaveLength(0);
  });

  it('Done reports one counts-only round (no sentence, no words) and leaves', async () => {
    const { onDone } = await mount();
    await act(async () => {
      fireEvent.click(screen.getByTestId('shadow-speak'));
    });
    await act(async () => FakeRecognition.instances[0].say("je m'appelle"));
    await act(async () => {
      fireEvent.click(screen.getByTestId('shadow-done'));
    });
    expect(onDone).toHaveBeenCalled();
    cleanup();
    expect(trackMock).toHaveBeenCalledTimes(1);
    expect(trackMock).toHaveBeenCalledWith({
      name: 'shadow_along_round',
      props: { timed: true, speech_supported: true, played: false, spoke: true, words_total: 7, words_caught: 2, exit: 'finished' },
    });
  });

  it('leaving without Done reports once, as "left"', async () => {
    await mount();
    cleanup();
    expect(trackMock).toHaveBeenCalledTimes(1);
    expect(trackMock.mock.calls[0][0]).toMatchObject({ name: 'shadow_along_round', props: { exit: 'left', spoke: false, played: false } });
  });

  it('the screen and its hooks never import the metered check, XP or the app state', () => {
    const dir = join(__dirname, '..');
    for (const f of ['ShadowAlong.tsx', 'useLiveHeard.ts', 'useWordHighlight.ts', 'shadowAlongCopy.ts']) {
      const src = readFileSync(join(dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      expect(src, f).not.toMatch(/assessPronunciation|pronunciationClient|dispatchAddXP|useApp\b|AppContext|\/api\/|useAudioBlobRecorder|labStore/);
    }
  });
});
