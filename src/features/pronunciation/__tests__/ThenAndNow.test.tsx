// @vitest-environment jsdom
// "You, then and now": two takes of one sentence from different days play side by side; a guest has none;
// a guardian-pending account sees the notice, not its audio; the words never judge.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const auth = vi.hoisted(() => ({ consentStatus: 'granted' as string }));
vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({ consentStatus: auth.consentStatus }),
  useOptionalAuth: () => ({ consentStatus: auth.consentStatus }),
}));
vi.mock('../../../components/GuardianConsentNotice', () => ({ GuardianConsentNotice: () => <p>Waiting for your parent/guardian's OK</p> }));
const trackMock = vi.hoisted(() => vi.fn());
vi.mock('../../../services/telemetry/telemetryService', () => ({ track: trackMock, captureError: vi.fn() }));
const played = vi.hoisted(() => ({ sizes: [] as number[] }));
vi.mock('../audio/clipPlayer', () => ({
  playClip: vi.fn(async (blob: Blob) => {
    played.sizes.push(blob.size);
    return true;
  }),
  stopClip: vi.fn(),
  canDecodeClip: vi.fn(async () => true),
}));

import { setStorageScope } from '../../../services/persistence/storage';
import { deleteAllTakes, keepTake, memoryBackend, setTakeBackend } from '../../../services/takeTimeline/takeStore';
import { ThenAndNow } from '../ThenAndNow';
import { DEVICE_NOTE, EMPTY_NOTE, EVICTED_NOTE, SIGNED_OUT_NOTE } from '../thenNowCopy';

const blob = (bytes: number) => new Blob([new Uint8Array(bytes)], { type: 'audio/webm' });
const day = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);
const click = async (el: HTMLElement) => act(async () => { fireEvent.click(el); });

beforeEach(() => {
  localStorage.clear();
  played.sizes = [];
  trackMock.mockClear();
  auth.consentStatus = 'granted';
  setTakeBackend(memoryBackend());
  setStorageScope('user-a');
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} }),
  });
});
afterEach(() => {
  cleanup();
  setTakeBackend(null);
});

async function renderScreen(onSayAgain = vi.fn()) {
  render(<ThenAndNow onSayAgain={onSayAgain} />);
  await screen.findByTestId('then-now');
  return onSayAgain;
}

describe('You, then and now', () => {
  it('plays two takes of one sentence from different days side by side, then first, now second', async () => {
    await keepTake({ text: 'Mes parents et moi, nous aimons la montagne.', audio: blob(3), now: day(2026, 9, 14) });
    await keepTake({ text: 'Mes parents et moi, nous aimons la montagne.', audio: blob(5), now: new Date() });
    await renderScreen();
    const card = await screen.findByTestId('then-now-sentence');
    expect(within(card).getByText('Then')).toBeTruthy();
    expect(within(card).getByText('Now')).toBeTruthy();
    expect(within(card).getAllByText('14 September').length).toBeGreaterThan(0);
    expect(within(card).getAllByText('Today').length).toBeGreaterThan(0);

    await click(within(card).getByTestId('then-play'));
    await waitFor(() => expect(played.sizes).toEqual([3]));
    await click(within(card).getByTestId('now-play'));
    await waitFor(() => expect(played.sizes).toEqual([3, 5]));
    played.sizes = [];
    await click(within(card).getByTestId('then-now-both'));
    await waitFor(() => expect(played.sizes).toEqual([3, 5]));
  });

  it('reports one retention event per sentence per visit, with a gap, an enum and a count — never text', async () => {
    await keepTake({ text: 'Bonjour.', audio: blob(3), now: day(2026, 9, 14) });
    await keepTake({ text: 'Bonjour.', audio: blob(5), now: day(2026, 11, 29) });
    await renderScreen();
    const card = await screen.findByTestId('then-now-sentence');
    await click(within(card).getByTestId('then-play'));
    await click(within(card).getByTestId('now-play'));
    await click(within(card).getByTestId('then-now-both'));
    await waitFor(() => expect(trackMock).toHaveBeenCalledTimes(1));
    expect(trackMock).toHaveBeenCalledWith({ name: 'then_now_played', props: { gap_days: 76, source: 'lab_home', sentences_kept: 1 } });
    expect(JSON.stringify(trackMock.mock.calls)).not.toMatch(/Bonjour/);
  });

  it('with one take so far it says so, plays it, and "Say it again" opens the Lab on that sentence', async () => {
    await keepTake({ text: 'Merci beaucoup.', audio: blob(4), now: day(2026, 11, 20) });
    const onSayAgain = await renderScreen();
    const card = await screen.findByTestId('then-now-sentence');
    expect(within(card).getByText(/One take so far, from 20 November/)).toBeTruthy();
    expect(within(card).queryByTestId('then-now-both')).toBeNull();
    await click(within(card).getByRole('button', { name: /You, 20 November/ }));
    await waitFor(() => expect(played.sizes).toEqual([4]));
    await click(within(card).getByRole('button', { name: 'Say it again' }));
    expect(onSayAgain).toHaveBeenCalledWith('Merci beaucoup.');
  });

  it('shows the invitation when nothing is kept, and always the on-this-device note', async () => {
    await renderScreen();
    expect(await screen.findByTestId('then-now-empty')).toBeTruthy();
    expect(screen.getByText(EMPTY_NOTE)).toBeTruthy();
    expect(screen.getByTestId('then-now-device-note').textContent).toBe(DEVICE_NOTE);
  });

  it('says honestly when the browser has cleared the recordings, then lets it go', async () => {
    await keepTake({ text: 'Bonjour.', audio: blob(3), now: day(2026, 9, 14) });
    setTakeBackend(memoryBackend());
    await renderScreen();
    expect(await screen.findByTestId('then-now-evicted')).toBeTruthy();
    expect(screen.getByText(EVICTED_NOTE)).toBeTruthy();
    await click(screen.getByRole('button', { name: 'OK' }));
    await waitFor(() => expect(screen.queryByTestId('then-now-evicted')).toBeNull());
  });

  it('deletes a sentence’s recordings only after a confirmation, and all of them on request', async () => {
    await keepTake({ text: 'Bonjour.', audio: blob(3), now: day(2026, 9, 14) });
    await keepTake({ text: 'Merci.', audio: blob(3), now: day(2026, 9, 15) });
    await renderScreen();
    await waitFor(() => expect(screen.getAllByTestId('then-now-sentence')).toHaveLength(2));
    const first = screen.getAllByTestId('then-now-sentence')[0];
    await click(within(first).getByRole('button', { name: 'Delete these recordings' }));
    expect(screen.getAllByTestId('then-now-sentence')).toHaveLength(2); // asked first
    await click(within(first).getByRole('button', { name: 'Yes, delete' }));
    await waitFor(() => expect(screen.getAllByTestId('then-now-sentence')).toHaveLength(1));
    await click(screen.getByRole('button', { name: 'Delete all my recordings' }));
    await click(screen.getByRole('button', { name: 'Yes, delete all' }));
    await waitFor(() => expect(screen.queryByTestId('then-now-sentence')).toBeNull());
  });

  it('a guardian-pending account sees the notice and none of its audio', async () => {
    await keepTake({ text: 'Bonjour.', audio: blob(3), now: day(2026, 9, 14) });
    auth.consentStatus = 'pending';
    render(<ThenAndNow onSayAgain={vi.fn()} />);
    expect(await screen.findByText(/Waiting for your parent/)).toBeTruthy();
    expect(screen.queryByTestId('then-now-sentence')).toBeNull();
    expect(played.sizes).toEqual([]);
  });

  it('a guest sees only the sign-in note — nothing is kept for them', async () => {
    await keepTake({ text: 'Bonjour.', audio: blob(3), now: day(2026, 9, 14) });
    setStorageScope('guest');
    render(<ThenAndNow onSayAgain={vi.fn()} />);
    expect(await screen.findByText(SIGNED_OUT_NOTE)).toBeTruthy();
    expect(screen.queryByTestId('then-now-sentence')).toBeNull();
    await deleteAllTakes();
  });

  it('never judges: no mark, count, "better" or "worse" anywhere on the screen', async () => {
    await keepTake({ text: 'Bonjour.', audio: blob(3), now: day(2026, 9, 14) });
    await keepTake({ text: 'Bonjour.', audio: blob(5), now: day(2026, 11, 29) });
    await renderScreen();
    const text = (await screen.findByTestId('then-now')).textContent ?? '';
    expect(text).not.toMatch(/better|worse|improv|progress|score|\bmark|grade|\bclear\b|correct|wrong|great|well done|\d\s*(?:of|\/)\s*\d|%/i);
  });
});
