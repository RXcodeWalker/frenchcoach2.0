// @vitest-environment jsdom
// The saver the Lab calls after an accepted sentence take: what audio it keeps, and when it stands down.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, renderHook, waitFor } from '@testing-library/react';

const auth = vi.hoisted(() => ({ value: { consentStatus: 'granted' } as { consentStatus: string } | null }));
vi.mock('../../../context/AuthContext', () => ({ useOptionalAuth: () => auth.value }));
const decode = vi.hoisted(() => ({ ok: (() => true) as (blob: Blob) => boolean }));
vi.mock('../audio/clipPlayer', () => ({ canDecodeClip: async (b: Blob) => decode.ok(b) }));

import { setStorageScope } from '../../../services/persistence/storage';
import { listTakes, memoryBackend, setTakeBackend, getTakeAudio } from '../../../services/takeTimeline/takeStore';
import { audioToKeep, useKeepTimelineTake } from '../keepTimelineTake';

const compact = new Blob([new Uint8Array(40)], { type: 'audio/webm' });
const wav = new Blob([new Uint8Array(4000)], { type: 'audio/wav' });
const captured = (over: Partial<{ blob: Blob; wav: Blob | null }> = {}) => ({ blob: compact, url: 'blob:x', waveSnapshot: [], wav, ...over });

beforeEach(() => {
  localStorage.clear();
  setTakeBackend(memoryBackend());
  setStorageScope('user-a');
  auth.value = { consentStatus: 'granted' };
  decode.ok = () => true;
});
afterEach(() => {
  cleanup();
  setTakeBackend(null);
});

describe('audioToKeep', () => {
  it('keeps the compact recording when this browser can decode it back', async () => {
    expect(await audioToKeep(captured())).toBe(compact);
  });
  it('falls back to the WAV when the compact one will not decode', async () => {
    decode.ok = (b) => b === wav;
    expect(await audioToKeep(captured())).toBe(wav);
  });
  it('keeps nothing when nothing can be played back', async () => {
    decode.ok = () => false;
    expect(await audioToKeep(captured())).toBeNull();
    decode.ok = () => true;
    expect(await audioToKeep(captured({ blob: new Blob([]), wav: null }))).toBeNull();
  });
});

describe('useKeepTimelineTake', () => {
  it('stores an account’s accepted take, on this device', async () => {
    const { result } = renderHook(() => useKeepTimelineTake());
    result.current('Bonjour, ça va ?', captured());
    await waitFor(async () => expect((await listTakes()).length).toBe(1));
    const [take] = await listTakes();
    expect(take.text).toBe('Bonjour, ça va ?');
    expect((await getTakeAudio(take.id))?.size).toBe(40);
  });

  it('stands down for an account still waiting for guardian consent', async () => {
    auth.value = { consentStatus: 'pending' };
    const { result } = renderHook(() => useKeepTimelineTake());
    result.current('Bonjour.', captured());
    await new Promise((r) => setTimeout(r, 20));
    expect(await listTakes()).toEqual([]);
  });

  it('stores nothing for a guest, and still works when rendered with no auth provider', async () => {
    setStorageScope('guest');
    auth.value = null;
    const backend = memoryBackend();
    setTakeBackend(backend);
    const { result } = renderHook(() => useKeepTimelineTake());
    result.current('Bonjour.', captured());
    await new Promise((r) => setTimeout(r, 20));
    expect(await backend.allMeta()).toEqual([]);
  });
});
