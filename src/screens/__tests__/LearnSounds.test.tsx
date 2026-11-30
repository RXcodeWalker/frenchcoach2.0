// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const app = { state: { notebook: [] as Array<{ answer: string }> } };
vi.mock('../../context/AppContext', () => ({ useApp: () => app }));
vi.mock('../../components/TopContextBar', () => ({
  TopContextBar: ({ subtitle, onBack, backLabel }: { subtitle?: string; onBack?: () => void; backLabel?: string }) => (
    <header>
      <span data-testid="subtitle">{subtitle}</span>
      <button onClick={onBack}>{backLabel}</button>
    </header>
  ),
}));
const labProps = vi.fn();
vi.mock('../../features/pronunciation/LabPractice', () => ({
  LabPractice: (props: { targetSentence: string; entry: string; onDone: () => void }) => {
    labProps(props);
    return (
      <div data-testid="lab-practice">
        {props.targetSentence}
        <button onClick={props.onDone}>Done</button>
      </div>
    );
  },
}));
const shadowProps = vi.fn();
vi.mock('../../features/pronunciation/ShadowAlong', () => ({
  ShadowAlong: (props: { sentence: string; onDone: () => void }) => {
    shadowProps(props);
    return (
      <div data-testid="shadow-along">
        {props.sentence}
        <button onClick={props.onDone}>Done</button>
      </div>
    );
  },
}));
vi.mock('../../features/pronunciation/audio/nativeVoice', () => ({
  playNative: vi.fn(async () => 'recorded'),
  stopNative: vi.fn(),
}));
vi.mock('../../services/telemetry/telemetryService', () => ({ track: vi.fn(), captureError: vi.fn() }));
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ consentStatus: 'granted' }),
  useOptionalAuth: () => ({ consentStatus: 'granted' }),
}));
vi.mock('../../features/pronunciation/audio/clipPlayer', () => ({ playClip: vi.fn(async () => true), stopClip: vi.fn(), canDecodeClip: async () => true }));

import { LearnSounds } from '../LearnSounds';
import { setStorageScope } from '../../services/persistence/storage';
import { keepTake, memoryBackend, setTakeBackend } from '../../services/takeTimeline/takeStore';

beforeEach(() => {
  localStorage.clear();
  setTakeBackend(memoryBackend());
  setStorageScope('guest');
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} }),
  });
});
afterEach(() => {
  cleanup();
  setTakeBackend(null);
  labProps.mockClear();
  shadowProps.mockClear();
  app.state.notebook = [];
});

function renderScreen() {
  render(
    <MemoryRouter initialEntries={['/learn/sounds']}>
      <Routes>
        <Route path="/learn/sounds" element={<LearnSounds />} />
        <Route path="/learn" element={<p>Learn topics</p>} />
      </Routes>
    </MemoryRouter>,
  );
}
const click = async (el: HTMLElement) => act(async () => { fireEvent.click(el); });

describe('LearnSounds (Lab home screen)', () => {
  it('opens on the home, and Back leaves the Lab for Learn', async () => {
    renderScreen();
    expect(screen.getByTestId('sounds-home')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Back to Learn' })).toBeTruthy();
    await click(screen.getByRole('button', { name: 'Back to Learn' }));
    expect(screen.getByText('Learn topics')).toBeTruthy();
  });

  it('a sound opens its guide; Back steps out to the home first', async () => {
    renderScreen();
    await click(screen.getByTestId('family-uOu'));
    expect(screen.getByTestId('sound-guide')).toBeTruthy();
    expect(screen.getByTestId('subtitle').textContent).toBe('U and OU');
    await click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByTestId('sounds-home')).toBeTruthy();
  });

  it('"Say it" on a guide word opens the Lab on that word, and Done returns to the same guide', async () => {
    renderScreen();
    await click(screen.getByTestId('family-uOu'));
    await click(screen.getByRole('button', { name: 'Say « rue »' }));
    expect(labProps).toHaveBeenLastCalledWith(expect.objectContaining({ targetSentence: 'rue', entry: 'sound_guide' }));
    await click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByTestId('sound-guide')).toBeTruthy();
  });

  it('ear training and tricky words open from the home', async () => {
    renderScreen();
    await click(screen.getByTestId('sounds-ear'));
    expect(screen.getByTestId('ear-training')).toBeTruthy();
    await click(screen.getByRole('button', { name: 'Back' }));
    await click(screen.getByTestId('sounds-tricky'));
    expect(screen.getByTestId('tricky-words')).toBeTruthy();
  });

  it('the guide\'s ear-training button starts on that sound', async () => {
    renderScreen();
    await click(screen.getByTestId('family-uOu'));
    await click(screen.getByRole('button', { name: /Ear training for this sound/ }));
    expect(within(screen.getByTestId('ear-training')).getByRole('button', { name: 'U and OU' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('picks a sentence to practise: the Lab opens on exactly that sentence as the home\'s entry, Done goes back to the picker', async () => {
    renderScreen();
    await click(screen.getByTestId('sounds-practise'));
    const first = within(screen.getByTestId('practice-picker')).getAllByRole('listitem')[0];
    const sentence = first.textContent ?? '';
    await click(within(first).getByRole('button'));
    expect(labProps).toHaveBeenLastCalledWith(expect.objectContaining({ targetSentence: sentence, entry: 'lab_home' }));
    await click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByTestId('practice-picker')).toBeTruthy();
  });

  it('Shadow along: the home card opens a model-answer picker; a sentence opens Shadow-along, Done and Back return to the picker', async () => {
    app.state.notebook = [{ answer: 'Hier, je suis allé au cinéma avec mes amis.' }];
    renderScreen();
    await click(screen.getByTestId('sounds-shadow'));
    expect(screen.getByTestId('subtitle').textContent).toBe('Shadow a sentence');
    expect(screen.queryByRole('button', { name: 'My notebook' })).toBeNull();
    const first = within(screen.getByTestId('practice-picker')).getAllByRole('listitem')[0];
    const sentence = first.textContent ?? '';
    await click(within(first).getByRole('button'));
    expect(shadowProps).toHaveBeenLastCalledWith(expect.objectContaining({ sentence }));
    expect(labProps).not.toHaveBeenCalled();
    expect(screen.getByTestId('subtitle').textContent).toBe('Shadow along');
    await click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByTestId('practice-picker')).toBeTruthy();
    await click(within(screen.getByTestId('practice-picker')).getAllByRole('listitem')[0].querySelector('button')!);
    await click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByTestId('practice-picker')).toBeTruthy();
  });

  it('the guide\'s sentences button opens the picker filtered to that sound', async () => {
    renderScreen();
    await click(screen.getByTestId('family-liaison'));
    await click(screen.getByRole('button', { name: /Practise sentences with this sound/ }));
    expect((screen.getByLabelText('Sound') as HTMLSelectElement).value).toBe('liaison');
  });

  it('offers the notebook as a source when the learner has kept answers', async () => {
    app.state.notebook = [{ answer: 'Hier, je suis allé au cinéma avec mes amis.' }];
    renderScreen();
    await click(screen.getByTestId('sounds-practise'));
    expect(screen.getByRole('button', { name: 'My notebook' })).toBeTruthy();
  });

  describe('You, then and now', () => {
    const rec = (bytes: number) => new Blob([new Uint8Array(bytes)], { type: 'audio/webm' });

    it('a guest keeps nothing, so the home has no card for it', () => {
      renderScreen();
      expect(screen.queryByTestId('sounds-then-now')).toBeNull();
    });

    it('a signed-in account sees the card, opens it, and "Say it again" opens the Lab on that sentence; Back returns to it', async () => {
      setStorageScope('user-a');
      await keepTake({ text: 'Merci beaucoup.', audio: rec(3), now: new Date(2026, 8, 14, 12) });
      await keepTake({ text: 'Merci beaucoup.', audio: rec(5), now: new Date(2026, 10, 20, 12) });
      renderScreen();
      const card = await screen.findByTestId('sounds-then-now');
      await waitFor(() => expect(card.textContent).toContain('One sentence to hear then and now'));
      await click(card);
      expect(screen.getByTestId('subtitle').textContent).toBe('Your own voice, side by side');
      expect(await screen.findByTestId('then-now-sentence')).toBeTruthy();

      await click(screen.getByRole('button', { name: 'Say it again' }));
      expect(labProps).toHaveBeenLastCalledWith(expect.objectContaining({ targetSentence: 'Merci beaucoup.', entry: 'lab_home' }));
      await click(screen.getByRole('button', { name: 'Done' }));
      expect(screen.getByTestId('then-now')).toBeTruthy();
      await click(screen.getByRole('button', { name: 'Back' }));
      expect(screen.getByTestId('sounds-home')).toBeTruthy();
    });

    it("Today's 5 minutes offers an old sentence to say again, and it opens the Lab on that sentence", async () => {
      setStorageScope('user-a');
      await keepTake({ text: 'Merci beaucoup.', audio: rec(3), now: new Date(2026, 7, 14, 12) });
      renderScreen();
      await waitFor(() => expect(screen.getByTestId('sounds-today').textContent).toContain('say an old sentence again'));
      await click(screen.getByTestId('sounds-today'));
      await click(screen.getByTestId('plan-revisit'));
      expect(labProps).toHaveBeenLastCalledWith(expect.objectContaining({ targetSentence: 'Merci beaucoup.', entry: 'lab_home' }));
      await click(screen.getByRole('button', { name: 'Done' }));
      expect(screen.getByTestId('plan-revisit').getAttribute('aria-label')).toContain('done');
    });

    it('a guest or a fresh account gets no revisit step', async () => {
      renderScreen();
      await click(screen.getByTestId('sounds-today'));
      expect(screen.queryByTestId('plan-revisit')).toBeNull();
    });

    it('an account with nothing kept still gets the card, with an invitation', async () => {
      setStorageScope('user-a');
      renderScreen();
      expect((await screen.findByTestId('sounds-then-now')).textContent).toContain('Your own recordings, side by side');
    });
  });
});
