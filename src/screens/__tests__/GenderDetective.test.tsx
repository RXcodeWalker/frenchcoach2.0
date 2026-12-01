// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../../components/TopContextBar', () => ({
  TopContextBar: ({ subtitle, onBack, backLabel }: { subtitle?: string; onBack?: () => void; backLabel?: string }) => (
    <header>
      <span data-testid="subtitle">{subtitle}</span>
      <button onClick={onBack}>{backLabel}</button>
    </header>
  ),
}));

const voice = vi.hoisted(() => ({ french: true }));
vi.mock('../../services/tts/ttsService', () => ({
  TTS: {
    isSupported: () => true,
    ensureVoiceReady: () => Promise.resolve(),
    hasFrenchVoice: () => voice.french,
    canSpeakFrench: () => voice.french,
    speak: vi.fn(() => Promise.resolve()),
    stop: vi.fn(),
    isSpeaking: () => false,
    onStateChange: vi.fn(),
  },
}));

import { GenderDetective } from '../GenderDetective';
import { NOUNS } from '../../data/genderDetective';
import { breaksRule } from '../../domain/gender/rules';

const KEY = 'frenchCoach_genderDetective';
const byFr = new Map(NOUNS.map(n => [n.fr, n]));

beforeEach(() => {
  localStorage.clear();
  voice.french = true;
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} }),
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function renderScreen() {
  render(
    <MemoryRouter initialEntries={['/gender-detective']}>
      <Routes>
        <Route path="/gender-detective" element={<GenderDetective />} />
        <Route path="/explore" element={<p>Explore hub</p>} />
      </Routes>
    </MemoryRouter>,
  );
}
const flush = () => act(async () => { await Promise.resolve(); });
const click = (el: HTMLElement) => act(() => { fireEvent.click(el); });
const byTestId = (id: string) => screen.getByTestId(id);
const stored = () => JSON.parse(localStorage.getItem(KEY) ?? '{}');
const seed = (last: object, extra: object = {}) => localStorage.setItem(KEY, JSON.stringify({ version: 1, bests: {}, last, weak: [], recent: [], trails: {}, ...extra }));
const SETUP = { mode: 'call', level: 'A2', pace: 'steady', focus: 'any', ruleId: null };

const word = () => byTestId('gender-word').textContent ?? '';
const rightPick = () => `gender-pick-${byFr.get(word())!.gender}`;
const wrongPick = () => `gender-pick-${byFr.get(word())!.gender === 'm' ? 'f' : 'm'}`;

async function start() {
  renderScreen();
  click(byTestId('gender-start'));
  await flush();
}

describe('Gender Detective setup', () => {
  it('opens with one primary action, says it earns no XP, and Back returns to Explore', () => {
    renderScreen();
    expect(byTestId('gender-start').textContent).toContain('Start · 10 questions');
    expect(screen.getByText(/doesn't earn XP/)).toBeTruthy();
    expect(byTestId('gender-rank').textContent).toBe('Rookie');
    click(screen.getByRole('button', { name: 'Back to Explore' }));
    expect(screen.getByText('Explore hub')).toBeTruthy();
  });

  it('remembers what was picked, and shows the clock pace on the button', () => {
    renderScreen();
    click(screen.getByRole('button', { name: /Rule-breaker/ }));
    click(screen.getByRole('button', { name: /Stretch/ }));
    click(screen.getByRole('button', { name: /Beat the clock/ }));
    expect(byTestId('gender-start').textContent).toContain('Start · 60 seconds');
    click(byTestId('gender-start'));
    expect(stored().last).toEqual({ mode: 'breaker', level: 'B1', pace: 'blitz', focus: 'any', ruleId: null });
  });

  it('offers exceptions for a call only, and My case file only once there are enough', () => {
    renderScreen();
    expect(byTestId('gender-focus-exceptions')).toBeTruthy();
    expect(screen.queryByTestId('gender-focus-slips')).toBeNull();
    click(screen.getByRole('button', { name: /Twin words/ }));
    expect(screen.queryByTestId('gender-focus-exceptions')).toBeNull();
  });
});

describe('a steady round', () => {
  it('plays ten questions, scores a clean round with three stars, and keeps the best and the trails', async () => {
    await start();
    expect(byTestId('gender-progress').textContent).toBe('Question 1 of 10');
    for (let i = 0; i < 10; i++) {
      click(byTestId(rightPick()));
      expect(byTestId('gender-feedback').getAttribute('data-tone')).toBe('right');
      click(byTestId('gender-next'));
    }
    expect(byTestId('gender-final-score').textContent).not.toBe('');
    expect(screen.getByRole('img', { name: '3 of 3 stars' })).toBeTruthy();
    await flush();
    const s = stored();
    expect(Object.keys(s.bests)).toEqual(['call:steady:A2']);
    expect(s.bests['call:steady:A2'].stars).toBe(3);
    expect(Object.values(s.trails).every(t => /^1+$/.test(t as string))).toBe(true);
    expect(s.weak).toEqual([]);
    expect(s.recent).toHaveLength(10);
  });

  it('a wrong answer names the rule, says when a word is an exception, and files it', async () => {
    seed({ ...SETUP, level: 'B1', focus: 'exceptions' });
    await start();
    const asked = byFr.get(word())!;
    expect(breaksRule(asked)).toBe(true);
    click(byTestId(wrongPick()));
    expect(byTestId('gender-feedback').getAttribute('data-tone')).toBe('wrong');
    expect(byTestId('gender-rule-line').textContent).toMatch(/^Exception!/);
    expect(byTestId('gender-phrase').textContent).toMatch(/^(un|une|au|en) /);
    expect(stored().weak.map((w: { id: string }) => w.id)).toContain(asked.id);
  });

  it('a clue costs half the points and does not name the gender', async () => {
    seed({ ...SETUP, focus: 'rule', ruleId: 'age' });
    await start();
    click(byTestId('gender-hint-button'));
    expect(byTestId('gender-hint').textContent).toMatch(/Words ending in -age/);
    expect(byTestId('gender-hint').textContent).not.toMatch(/masculine|feminine/i);
    expect(screen.queryByTestId('gender-hint-button')).toBeNull();
    click(byTestId(rightPick()));
    expect(byTestId('gender-score').textContent).toBe('5');
    expect(byTestId('gender-verdict').textContent).toBe('Right, with a clue');
  });

  it('asks before leaving, and keeps what was answered', async () => {
    await start();
    click(byTestId(wrongPick()));
    click(screen.getByRole('button', { name: 'Leave round' }));
    expect(screen.getByText('Leave this round?')).toBeTruthy();
    click(byTestId('gender-stay'));
    expect(byTestId('gender-feedback')).toBeTruthy();
    click(screen.getByRole('button', { name: 'Leave round' }));
    click(byTestId('gender-leave'));
    expect(byTestId('gender-start')).toBeTruthy();
    expect(stored().weak).toHaveLength(1);
    expect(stored().bests).toEqual({});
  });
});

describe('rule-breaker', () => {
  it('picks the one word that breaks the rule', async () => {
    seed({ ...SETUP, mode: 'breaker', level: 'B1' });
    await start();
    const options = [0, 1, 2, 3].map(i => byTestId(`gender-option-${i}`));
    const odd = options.findIndex(o => breaksRule(byFr.get(within(o).getAllByText(/./)[0].textContent ?? '')!));
    expect(odd).toBeGreaterThanOrEqual(0);
    expect(byTestId('gender-headline').textContent).toMatch(/^All four (end in|are) /);
    click(options[odd]);
    expect(byTestId(`gender-option-${odd}`).getAttribute('data-state')).toBe('odd');
    expect(byTestId('gender-verdict').textContent).toBe('Caught the exception!');
    expect(byTestId('gender-answer-line').textContent).toMatch(/is the exception/);
  });
});

describe('the clock round', () => {
  it('ends when the clock runs out and shows the results', async () => {
    vi.useFakeTimers();
    seed({ ...SETUP, pace: 'blitz' });
    renderScreen();
    click(byTestId('gender-start'));
    expect(byTestId('clock-time').textContent).toBe('1:00');
    click(byTestId(rightPick()));
    expect(byTestId('gender-flash')).toBeTruthy();
    expect(byTestId('gender-progress').textContent).toBe('Question 2');
    await act(async () => { await vi.advanceTimersByTimeAsync(61_000); });
    expect(screen.getByText(/Time’s up/)).toBeTruthy();
  });

  it('three wrong answers end it, one at a time, after each answer is read', async () => {
    seed({ ...SETUP, pace: 'blitz' });
    await start();
    for (let i = 0; i < 3; i++) {
      click(byTestId(wrongPick()));
      expect(byTestId('gender-feedback')).toBeTruthy();
      click(byTestId('gender-next'));
    }
    expect(screen.getByText(/Three strikes/)).toBeTruthy();
  });
});

describe('the field guide', () => {
  it('lists the rules, searches them, and drills one', async () => {
    renderScreen();
    click(byTestId('gender-open-guide'));
    expect(byTestId('gender-rule-age')).toBeTruthy();
    expect(screen.getByText(/not an official grading/)).toBeTruthy();
    act(() => { fireEvent.change(byTestId('gender-guide-search'), { target: { value: '-tion' } }); });
    expect(screen.queryByTestId('gender-rule-age')).toBeNull();
    expect(byTestId('gender-rule-tion')).toBeTruthy();
    act(() => { fireEvent.change(byTestId('gender-guide-search'), { target: { value: 'zzzz' } }); });
    expect(byTestId('gender-guide-empty')).toBeTruthy();
    act(() => { fireEvent.change(byTestId('gender-guide-search'), { target: { value: 'age' } }); });
    expect(within(byTestId('gender-exceptions-age')).getByText(/image/)).toBeTruthy();
    click(byTestId('gender-drill-rule-age'));
    await flush();
    expect(word()).toMatch(/age$/);
    expect(stored().last).toMatchObject({ focus: 'rule', ruleId: 'age', mode: 'call' });
  });

  it('shows a cracked rule from earlier rounds', () => {
    seed(SETUP, { trails: { age: '11111' } });
    renderScreen();
    expect(byTestId('gender-cracked').textContent).toBe('1');
    click(byTestId('gender-open-guide'));
    expect(byTestId('gender-cracked-age')).toBeTruthy();
  });
});

describe('without a French voice', () => {
  it('still plays: nothing here depends on hearing', async () => {
    voice.french = false;
    await start();
    click(byTestId(rightPick()));
    expect(byTestId('gender-feedback')).toBeTruthy();
  });
});
