import { beforeEach, describe, expect, it, vi } from 'vitest';

const post = vi.fn();
let failWith: unknown = null;
vi.mock('../../../services/api/apiClient', async () => {
  const actual = await vi.importActual<typeof import('../../../services/api/apiClient')>('../../../services/api/apiClient');
  return { ...actual, apiPostJson: (...a: unknown[]) => (failWith ? new Promise((_, rej) => setTimeout(() => rej(failWith), 0)) : post(...a)) };
});

import { ApiHttpError, TranscribeHttpError } from '../../../services/api/apiClient';
import { IbdpApiError, isLimitIbdpError, isRetryableIbdpError, ibdpOralFeedback, ibdpOralTurn, ibdpTranscribe, mapIbdpError, newIbdpId } from '../ibdpApi';

beforeEach(() => { post.mockReset(); failWith = null; });

const turnReq = { turn_id: 't', level: 'SL', part: 'part3', theme_id: 'identities', opening_question: 'Q ?', history: [], candidate_transcript: 'oui', elapsed_sec: 12, themes_covered: ['identities'], wrap_up: false } as const;

describe('ibdpApi request shapes', () => {
  it('posts the turn body unchanged to /api/ibdp/oral/turn', async () => {
    post.mockResolvedValue({ reply: 'Pourquoi ?', move: 'follow_up', theme_id: 'identities', source: 'groq' });
    const out = await ibdpOralTurn({ ...turnReq, history: [], themes_covered: ['identities'] });
    expect(out.reply).toBe('Pourquoi ?');
    expect(post.mock.calls[0][0]).toBe('/api/ibdp/oral/turn');
    expect(post.mock.calls[0][1]).toEqual(turnReq);
    expect(post.mock.calls[0][2]).toBeInstanceOf(AbortSignal);
  });

  it('posts feedback to /api/ibdp/oral/feedback with the LB2020 edition', async () => {
    post.mockResolvedValue({ criteria: [] });
    const body = { request_id: 'r', level: 'SL', part: 'part3', edition: 'LB2020', transcript: [], duration_sec: 300, themes_covered: [] } as const;
    await ibdpOralFeedback({ ...body, transcript: [], themes_covered: [] });
    expect(post.mock.calls[0][0]).toBe('/api/ibdp/oral/feedback');
    expect(post.mock.calls[0][1]).toEqual(body);
  });

  it('transcribes with purpose ibdp_oral, French, and trims', async () => {
    const t = vi.fn().mockResolvedValue({ text: '  bonjour ', source: 'groq', segments: [] });
    expect(await ibdpTranscribe(new Blob(['x']), t)).toBe('bonjour');
    expect(t.mock.calls[0][1]).toBe('fr');
    expect(t.mock.calls[0][2]).toEqual({ purpose: 'ibdp_oral' });
  });

  it('turns an unavailable transcription into a mapped error', async () => {
    const t = vi.fn().mockResolvedValue({ text: '', source: 'transcription-unavailable', segments: [] });
    await expect(ibdpTranscribe(new Blob(['x']), t)).rejects.toMatchObject({ kind: 'unavailable' });
  });

  it('a daily-cap transcription 429 (no Retry-After) is daily_limit', async () => {
    const t = vi.fn().mockRejectedValue(new TranscribeHttpError(429, null));
    await expect(ibdpTranscribe(new Blob(['x']), t)).rejects.toMatchObject({ kind: 'daily_limit' });
  });
});

describe('error mapping', () => {
  it('maps quota, rate-limit, edition and generic failures', () => {
    const daily = new ApiHttpError('/api/ibdp/oral/turn', 429, JSON.stringify({ detail: { error: 'daily_quota_reached' } }));
    expect(mapIbdpError(daily).kind).toBe('daily_limit');
    expect(mapIbdpError(new ApiHttpError('/x', 429, 'slow down')).kind).toBe('rate_limited');
    expect(mapIbdpError(new ApiHttpError('/x', 422, JSON.stringify({ detail: { error: 'edition_not_covered' } }))).kind).toBe('not_covered');
    expect(mapIbdpError(new ApiHttpError('/x', 502, '')).kind).toBe('unavailable');
    expect(mapIbdpError(new Error('boom')).kind).toBe('unavailable');
    expect(mapIbdpError(new IbdpApiError('sign_in', 'm')).kind).toBe('sign_in');
  });

  it('maps guest_limit_reached to a sign-in kind that is not retryable', () => {
    const e = mapIbdpError(new ApiHttpError('/api/ibdp/oral/turn', 429, JSON.stringify({ detail: { error: 'guest_limit_reached' } })));
    expect(e.kind).toBe('guest_limit');
    expect(e.message).toMatch(/sign in/i);
    expect(isRetryableIbdpError(e.kind)).toBe(false);
    expect(isLimitIbdpError(e.kind)).toBe(true);
    expect(isRetryableIbdpError('rate_limited')).toBe(true);
    expect(isRetryableIbdpError('daily_limit')).toBe(false);
  });

  it('a rejected post surfaces as an IbdpApiError', async () => {
    failWith = new ApiHttpError('/api/ibdp/oral/turn', 429, JSON.stringify({ detail: { error: 'daily_quota_reached' } }));
    const err = await ibdpOralTurn({ ...turnReq, history: [], themes_covered: [] }).then(() => null, (e: unknown) => e);
    expect(err instanceof IbdpApiError).toBe(true);
    expect((err as IbdpApiError).kind).toBe('daily_limit');
  });

  it('ids are unique uuids', () => {
    expect(newIbdpId()).not.toBe(newIbdpId());
    expect(newIbdpId()).toMatch(/^[0-9a-f-]{36}$/);
  });
});

describe('parseIbdpMarks', () => {
  it('accepts well-formed marks and rejects anything malformed', async () => {
    const { parseIbdpMarks, parseMarksCalibrated } = await import('../ibdpApi');
    expect(parseIbdpMarks({ A: { mark: 7, max: 12 } })).toEqual({ A: { mark: 7, max: 12 } });
    for (const bad of [null, undefined, 5, 'x', [], {}, { A: 7 }, { A: { mark: 13, max: 12 } }, { A: { mark: -1, max: 12 } }, { A: { mark: 1, max: 0 } }, { A: { mark: NaN, max: 12 } }, { A: { mark: 1, max: 12 }, B: null }]) {
      expect(parseIbdpMarks(bad)).toBeNull();
    }
    expect(parseMarksCalibrated(true)).toBe(true);
    expect(parseMarksCalibrated('true')).toBeNull();
  });
});
