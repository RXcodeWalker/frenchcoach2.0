import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const played: { text: string; voice?: string }[] = [];
let recordedResult: (text: string) => 'played' | 'missing' | 'stopped' = () => 'played';
let recordedOn = true;
const spoken: string[] = [];
let french = true;
let supported = true;

vi.mock('../../../../services/tts/recordedVoice', () => ({
  recordedVoicesEnabled: () => recordedOn,
  primeRecordedAudio: vi.fn(),
  stopRecorded: vi.fn(),
  playRecorded: vi.fn(async (text: string, o: { voice?: string }) => {
    played.push({ text, voice: o.voice });
    return recordedResult(text);
  }),
}));
vi.mock('../../../../services/tts/ttsService', () => ({
  TTS: {
    stop: vi.fn(),
    isSupported: () => supported,
    hasFrenchVoice: () => french,
    ensureVoiceReady: async () => {},
    speak: vi.fn(async (text: string) => { spoken.push(text); }),
  },
}));

import { NO_FRENCH_VOICE_NOTE, SPEAKER_GAP_MS, LISTENING_PLAYBACK_ID, REGIONAL_VOICES_MISSING_NOTE, playListeningText, stopListening } from '../player';
import { playbackStatusFor, pausePlayback, resumePlayback, resetPlaybackForTests } from '../../../../services/audio/playbackControl';
import type { ListeningText } from '../../../../data/ibdp/listeningTypes';

const TEXT: ListeningText = {
  id: 'l2-sl-9-a',
  themeId: 'identities',
  intro: 'Vous allez entendre une conversation.',
  appForm: 'conversation',
  speakers: [
    { id: 's1', label: 'Personne 1', voice: 'sylvie', appAccent: 'Québec' },
    { id: 's2', label: 'Personne 2', voice: 'gerard', appAccent: 'Belgique' },
  ],
  lines: [
    { speaker: 's1', text: 'Salut, ça va ?' },
    { speaker: 's2', text: 'Oui, et toi ?' },
    { speaker: 's1', text: 'Très bien.' },
  ],
  items: [],
  appEn: 'A chat.',
};

const run = async (p: Promise<unknown>) => { await vi.runAllTimersAsync(); return p; };

beforeEach(() => {
  vi.useFakeTimers();
  played.length = 0;
  spoken.length = 0;
  recordedResult = () => 'played';
  recordedOn = true;
  french = true;
  supported = true;
  resetPlaybackForTests();
});
afterEach(() => { stopListening(); vi.useRealTimers(); });

describe('playListeningText', () => {
  it('plays every line in order, each in its speaker\'s recorded voice', async () => {
    const lines: (number | null)[] = [];
    const result = await run(playListeningText(TEXT, { onLine: (i) => lines.push(i) }));
    expect(result).toBe('completed');
    expect(played).toEqual([
      { text: 'Salut, ça va ?', voice: 'sylvie' },
      { text: 'Oui, et toi ?', voice: 'gerard' },
      { text: 'Très bien.', voice: 'sylvie' },
    ]);
    expect(lines).toEqual([0, 1, 2, null]);
    expect(spoken).toEqual([]);
  });

  it('leaves a short gap between speakers, not after the last line', async () => {
    const p = playListeningText(TEXT);
    await vi.advanceTimersByTimeAsync(0);
    expect(played).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(SPEAKER_GAP_MS - 1);
    expect(played).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(played).toHaveLength(2);
    await run(p);
    expect(played).toHaveLength(3);
  });

  it('falls back to the browser French voice for a missing recording, and says so once', async () => {
    recordedResult = (t) => (t === 'Très bien.' ? 'played' : 'missing');
    const onFallback = vi.fn();
    const result = await run(playListeningText(TEXT, { onFallback }));
    expect(result).toBe('completed');
    expect(spoken).toEqual(['Salut, ça va ?', 'Oui, et toi ?']);
    expect(onFallback).toHaveBeenCalledTimes(1);
    expect(REGIONAL_VOICES_MISSING_NOTE).toBe("Recorded regional voices aren't available for this text yet, so your device's French voice reads it — you won't hear the accents.");
  });

  it('with the recorded-voices flag off, reads with the browser voice and never asks for a recording', async () => {
    recordedOn = false;
    const onFallback = vi.fn();
    await run(playListeningText(TEXT, { onFallback }));
    expect(played).toEqual([]);
    expect(spoken).toHaveLength(3);
    expect(onFallback).toHaveBeenCalledTimes(1);
  });

  it('with no French device voice the text cannot be played: "silent", reported once, never an English voice, no "device voice reads it" notice', async () => {
    recordedOn = false;
    french = false;
    const onSilent = vi.fn();
    const onFallback = vi.fn();
    const result = await run(playListeningText(TEXT, { onSilent, onFallback }));
    expect(result).toBe('silent');
    expect(onSilent).toHaveBeenCalledTimes(1);
    expect(onFallback).not.toHaveBeenCalled();
    expect(spoken).toEqual([]);
    expect(playbackStatusFor(LISTENING_PLAYBACK_ID)).toBe('idle');
    supported = false;
    expect(await run(playListeningText(TEXT))).toBe('silent');
    expect(spoken).toEqual([]);
    expect(NO_FRENCH_VOICE_NOTE).toBe("This device has no French voice, so this text can't be played here. Try another browser or device.");
  });

  it('a missing recording with a French voice keeps the existing notice (not silent)', async () => {
    recordedResult = () => 'missing';
    const onSilent = vi.fn();
    expect(await run(playListeningText(TEXT, { onSilent }))).toBe('completed');
    expect(onSilent).not.toHaveBeenCalled();
  });

  it('stops on demand: resolves "stopped" and plays nothing further', async () => {
    const p = playListeningText(TEXT);
    await vi.advanceTimersByTimeAsync(10);
    expect(played).toHaveLength(1);
    stopListening();
    expect(await run(p)).toBe('stopped');
    expect(played).toHaveLength(1);
    expect(playbackStatusFor(LISTENING_PLAYBACK_ID)).toBe('idle');
  });

  it('a new play supersedes the old one', async () => {
    const first = playListeningText(TEXT);
    await vi.advanceTimersByTimeAsync(10);
    const second = playListeningText(TEXT);
    expect(await run(first)).toBe('stopped');
    expect(await run(second)).toBe('completed');
  });

  it('an engine reporting "stopped" ends the play', async () => {
    recordedResult = () => 'stopped';
    expect(await run(playListeningText(TEXT))).toBe('stopped');
    expect(played).toHaveLength(1);
  });

  it('is attached to playbackControl: playing while it runs, and a pause between lines holds the next line', async () => {
    const p = playListeningText(TEXT);
    await vi.advanceTimersByTimeAsync(10);
    expect(playbackStatusFor(LISTENING_PLAYBACK_ID)).toBe('playing');
    pausePlayback();
    expect(playbackStatusFor(LISTENING_PLAYBACK_ID)).toBe('paused');
    await vi.advanceTimersByTimeAsync(SPEAKER_GAP_MS * 3);
    expect(played).toHaveLength(1); // held at the gap
    resumePlayback();
    expect(await run(p)).toBe('completed');
    expect(played).toHaveLength(3);
    expect(playbackStatusFor(LISTENING_PLAYBACK_ID)).toBe('idle');
  });

  it('uses Henri for a voice id it does not know', async () => {
    const odd: ListeningText = { ...TEXT, speakers: [{ id: 's1', label: 'A', voice: 'nobody', appAccent: '' }], lines: [{ speaker: 's1', text: 'Allô.' }] };
    await run(playListeningText(odd));
    expect(played[0].voice).toBe('henri');
  });
});
