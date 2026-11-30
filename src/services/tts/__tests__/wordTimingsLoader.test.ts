// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadWordTimings, resetWordTimingsForTests } from '../wordTimingsLoader';
import { voiceObjectPath } from '../voiceKey';

const VALID = { v: 1, by: 'x', n: 2, dur: 1500, w: [[100, 600], [700, 1300]] };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  vi.stubEnv('VITE_RECORDED_VOICES', '1');
  vi.stubEnv('VITE_SUPABASE_URL', 'https://x.supabase.co');
  resetWordTimingsForTests();
});
afterEach(() => vi.unstubAllEnvs());

describe('loadWordTimings', () => {
  it('fetches the sidecar next to the line\'s MP3 and parses it', async () => {
    const fetchMock = vi.fn(async () => json(VALID));
    const t = await loadWordTimings('Bonjour tout', fetchMock as unknown as typeof fetch);
    expect(t?.n).toBe(2);
    const path = (await voiceObjectPath('Bonjour tout', 'henri')).replace(/\.mp3$/, '.json');
    expect((fetchMock.mock.calls[0] as unknown[])[0]).toBe(`https://x.supabase.co/storage/v1/object/public/tts-audio/${path}`);
  });

  it('a 404 is "no timings" and is remembered (one request per page)', async () => {
    const fetchMock = vi.fn(async () => json({}, 404));
    expect(await loadWordTimings('Bonjour tout', fetchMock as unknown as typeof fetch)).toBeNull();
    expect(await loadWordTimings('Bonjour tout', fetchMock as unknown as typeof fetch)).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('a file for a different word count is rejected', async () => {
    const fetchMock = vi.fn(async () => json(VALID));
    expect(await loadWordTimings('Un deux trois', fetchMock as unknown as typeof fetch)).toBeNull();
  });

  it('a network error is null and is tried again next time', async () => {
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(json(VALID));
    expect(await loadWordTimings('Bonjour tout', fetchMock as unknown as typeof fetch)).toBeNull();
    expect((await loadWordTimings('Bonjour tout', fetchMock as unknown as typeof fetch))?.n).toBe(2);
  });

  it('does nothing (no request) when recorded voices are off', async () => {
    vi.stubEnv('VITE_RECORDED_VOICES', '');
    const fetchMock = vi.fn();
    expect(await loadWordTimings('Bonjour tout', fetchMock as unknown as typeof fetch)).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
