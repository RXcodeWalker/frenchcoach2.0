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

// A browser that can say French and is silent: the test reads what it was asked to say.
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

// The microphone: the test decides what the recogniser "heard".
const mic = vi.hoisted(() => ({ heard: '', supported: true, started: 0 }));
vi.mock('../../features/recording/useRecording', async () => {
  const React = await import('react');
  return {
    useRecording: () => {
      const [isRecording, setRecording] = React.useState(false);
      return {
        isRecording,
        sttSupported: mic.supported,
        sttError: null,
        start: () => {
          mic.started += 1;
          setRecording(true);
        },
        stop: () => {
          setRecording(false);
          return Promise.resolve(mic.heard);
        },
      };
    },
  };
});
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ consentStatus: 'unknown' }) }));

import { AnswerBuilder } from '../AnswerBuilder';
import { TTS } from '../../services/tts/ttsService';
import { STORAGE_KEYS } from '../../services/persistence/storage';
import { BUILD_ORDER, answerText, createRound, rightCard, seededRandom, type Question, type Setup } from '../../features/answerBuilder/engine';

const speak = TTS.speak as unknown as ReturnType<typeof vi.fn>;
const SEED = 4242;
const WHOLE: Setup = { level: 'A2', practice: 'whole', english: true };

/** The round the screen will deal: same setup, same seed, nothing seen lately. */
const dealt = (setup: Setup): Question[] => createRound(setup, seededRandom(SEED), []);

function seedSetup(setup: Setup) {
  localStorage.setItem(STORAGE_KEYS.answerBuilder, JSON.stringify({ version: 1, last: setup, built: 0, recent: [], tries: {} }));
}

beforeEach(() => {
  localStorage.clear();
  voice.french = true;
  mic.heard = '';
  mic.supported = true;
  mic.started = 0;
  speak.mockClear();
  vi.spyOn(Date, 'now').mockReturnValue(SEED);
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} }),
  });
  Object.defineProperty(window, 'webkitSpeechRecognition', { configurable: true, writable: true, value: function Recognition() {} });
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderScreen() {
  render(
    <MemoryRouter initialEntries={['/answer-builder']}>
      <Routes>
        <Route path="/answer-builder" element={<AnswerBuilder />} />
        <Route path="/explore" element={<p>Explore hub</p>} />
      </Routes>
    </MemoryRouter>,
  );
}
const flush = () => act(async () => { await Promise.resolve(); });
const click = (el: HTMLElement) => act(() => { fireEvent.click(el); });
const byTestId = (id: string) => screen.getByTestId(id);
const maybe = (id: string) => screen.queryByTestId(id);

async function start(setup: Setup = WHOLE) {
  seedSetup(setup);
  renderScreen();
  await flush();
  click(byTestId('ab-start'));
  await flush();
}

/** The card on screen whose French is exactly `fr`. */
function cardWith(fr: string): HTMLElement {
  const cards = screen.getAllByTestId(/^ab-card-\d$/);
  const hit = cards.find(c => c.querySelector('[lang="fr"]')?.textContent === fr);
  if (!hit) throw new Error(`no card says “${fr}”; the cards say ${cards.map(c => c.textContent).join(' | ')}`);
  return hit;
}

/** Builds the answer by choosing the right card at every step the screen asks for. */
async function buildAnswer(q: Question, slots: readonly (typeof BUILD_ORDER)[number][] = BUILD_ORDER) {
  for (const slot of slots) {
    expect(byTestId('ab-choose').textContent).toBeTruthy();
    click(cardWith(rightCard(q, slot).fr));
    await flush();
  }
}

describe('Answer Builder: setup', () => {
  it('explains the five parts and offers a level, what to build and English help', async () => {
    renderScreen();
    await flush();
    const parts = within(byTestId('ab-parts')).getAllByRole('listitem');
    expect(parts.map(li => li.textContent)).toEqual([
      expect.stringContaining('Opinion'),
      expect.stringContaining('Reason'),
      expect.stringContaining('Example'),
      expect.stringContaining('Time frame'),
      expect.stringContaining('Linking word'),
    ]);
    expect(byTestId('ab-start').textContent).toContain('5 answers');
    expect(byTestId('ab-built-total').textContent).toBe('0');
    expect(screen.getAllByRole('button', { name: /Whole answer|Opinion and reason|Examples|Time frames|Linking words/ })).toHaveLength(5);
  });

  it('says plainly that it earns nothing and judges nothing', async () => {
    renderScreen();
    await flush();
    expect(document.body.textContent).toMatch(/doesn’t earn XP/);
    expect(document.body.textContent).toMatch(/never judges your answer/);
    expect(document.body.textContent).not.toMatch(/\b(score|grade|band|marks?|marked)\b/i);
  });

  it('remembers the setup it was left with', async () => {
    seedSetup({ level: 'B1', practice: 'linking', english: false });
    renderScreen();
    await flush();
    expect(byTestId('ab-practice-linking').getAttribute('aria-pressed')).toBe('true');
    expect(byTestId('ab-english-toggle').getAttribute('aria-pressed')).toBe('false');
    expect(byTestId('ab-start').textContent).toContain('8 answers');
  });

  it('points to a part that has tripped the learner lately', async () => {
    localStorage.setItem(
      STORAGE_KEYS.answerBuilder,
      JSON.stringify({ version: 1, last: null, built: 3, recent: [], tries: { connective: [1, 1, 0, 1, 1, 0, 1] } }),
    );
    renderScreen();
    await flush();
    expect(byTestId('ab-suggested').textContent).toContain('linking word');
    expect(byTestId('ab-built-total').textContent).toBe('3');
  });
});

describe('Answer Builder: building an answer', () => {
  it('starts with the question and the plain answer, and nothing built', async () => {
    const q = dealt(WHOLE)[0];
    await start();
    expect(byTestId('ab-progress').textContent).toBe('Answer 1 of 5');
    expect(byTestId('ab-question').textContent).toBe(q.fr);
    expect(byTestId('ab-row-seed').textContent).toContain(q.seed.fr);
    expect(byTestId('ab-count').textContent).toBe('0');
    expect(byTestId('ab-row-opinion').getAttribute('data-state')).toBe('active');
    expect(screen.getAllByTestId(/^ab-card-\d$/)).toHaveLength(3);
    expect(byTestId('ab-choose').textContent).toBe('Choose the opinion');
  });

  it('explains a wrong card in words, takes it off, and lets the learner choose again', async () => {
    const q = dealt(WHOLE)[0];
    await start();
    const wrong = q.offers.opinion.find(c => c.trap === 'fact')!;
    click(cardWith(wrong.fr));
    expect(byTestId('ab-note').textContent).toMatch(/fact/);
    expect(byTestId('ab-note').getAttribute('data-ok')).toBe('false');
    expect(cardWith(wrong.fr).getAttribute('data-state')).toBe('wrong');
    expect(cardWith(wrong.fr).textContent).toContain('Not this one');
    expect((cardWith(wrong.fr) as HTMLButtonElement).disabled).toBe(true);
    expect(byTestId('ab-count').textContent).toBe('0');
    click(cardWith(rightCard(q, 'opinion').fr));
    expect(byTestId('ab-count').textContent).toBe('1');
    expect(byTestId('ab-note').getAttribute('data-ok')).toBe('true');
    expect(byTestId('ab-row-opinion').getAttribute('data-state')).toBe('filled');
    expect(byTestId('ab-choose').textContent).toBe('Choose the reason');
  });

  it('counts the parts as they join, and asks for the linking word last, showing what it leads into', async () => {
    const q = dealt(WHOLE)[0];
    await start();
    await buildAnswer(q, ['opinion', 'reason', 'example']);
    expect(byTestId('ab-count').textContent).toBe('3');
    expect(byTestId('ab-row-connective').textContent).toContain('after the time frame');
    await buildAnswer(q, ['timeFrame']);
    expect(byTestId('ab-count').textContent).toBe('4');
    expect(byTestId('ab-choose').textContent).toBe('Choose the linking word');
    expect(byTestId('ab-leads-into').textContent).toContain(rightCard(q, 'timeFrame').fr);
  });

  it('shows the finished answer with the words that carry each part, and counts what it added', async () => {
    const q = dealt(WHOLE)[0];
    await start();
    await buildAnswer(q);
    expect(byTestId('ab-answer').textContent).toBe(answerText({ q, placed: Object.fromEntries(BUILD_ORDER.map(k => [k, rightCard(q, k)])), wrong: {} }));
    expect(byTestId('ab-answer').querySelectorAll('[data-signal="true"]')).toHaveLength(5);
    expect(byTestId('ab-built-parts').textContent).toBe('5');
    expect(byTestId('ab-built-frames').textContent).toBe(`present + ${q.frame}`);
    expect(within(byTestId('ab-structures')).getAllByRole('listitem')).toHaveLength(5);
    expect(byTestId('ab-compare').textContent).toContain('Plain answer');
    expect(maybe('ab-choose')).toBeNull();
  });

  it('hides the English when it is switched off, mid-round', async () => {
    const q = dealt(WHOLE)[0];
    await start();
    expect(byTestId('ab-row-seed').textContent).toContain(q.seed.en);
    click(byTestId('ab-english'));
    expect(byTestId('ab-row-seed').textContent).not.toContain(q.seed.en);
    expect(cardWith(rightCard(q, 'opinion').fr).textContent).not.toContain(rightCard(q, 'opinion').en);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.answerBuilder)!).last.english).toBe(false);
  });
});

describe('Answer Builder: hear it and say it', () => {
  it('plays the built answer in the browser voice, never a recorded one', async () => {
    const q = dealt(WHOLE)[0];
    await start();
    await buildAnswer(q);
    click(byTestId('ab-hear'));
    await flush();
    expect(speak).toHaveBeenCalledTimes(1);
    expect(speak.mock.calls[0][0]).toBe(byTestId('ab-answer').textContent);
    expect(speak.mock.calls[0][1]).not.toHaveProperty('recorded');
    click(byTestId('ab-slow'));
    await flush();
    expect(speak.mock.calls[1][1]).toEqual({ rate: 0.6 });
  });

  it('offers no Hear it, and says why, when the device has no French voice', async () => {
    voice.french = false;
    const q = dealt(WHOLE)[0];
    await start();
    await buildAnswer(q);
    expect(maybe('ab-hear')).toBeNull();
    expect(byTestId('ab-no-voice').textContent).toMatch(/no French voice/);
  });

  it('shows what was heard and which parts the captions found', async () => {
    const q = dealt(WHOLE)[0];
    await start();
    await buildAnswer(q);
    mic.heard = byTestId('ab-answer').textContent!;
    click(byTestId('ab-mic'));
    expect(byTestId('ab-mic').textContent).toBe('Stop');
    click(byTestId('ab-mic'));
    await flush();
    expect(byTestId('ab-heard-text').textContent).toContain(mic.heard);
    expect(byTestId('ab-heard-count').textContent).toBe('The captions picked up 5 of the 5 parts.');
    for (const slot of BUILD_ORDER) expect(byTestId(`ab-heard-${slot}`).getAttribute('data-heard')).toBe('true');
    expect(byTestId('ab-mic').textContent).toBe('Say it again');
  });

  it('calls a part "not picked up", never wrong, when only some of it was heard', async () => {
    const q = dealt(WHOLE)[0];
    await start();
    await buildAnswer(q);
    mic.heard = `${rightCard(q, 'opinion').fr} ${rightCard(q, 'reason').fr}`;
    click(byTestId('ab-mic'));
    click(byTestId('ab-mic'));
    await flush();
    expect(byTestId('ab-heard-count').textContent).toBe('The captions picked up 2 of the 5 parts.');
    expect(byTestId('ab-heard-example').textContent).toContain('Not picked up');
    expect(byTestId('ab-heard').textContent).not.toMatch(/wrong|incorrect|mistake/i);
  });

  it('says nothing was heard instead of counting', async () => {
    const q = dealt(WHOLE)[0];
    await start();
    await buildAnswer(q);
    mic.heard = '';
    click(byTestId('ab-mic'));
    click(byTestId('ab-mic'));
    await flush();
    expect(byTestId('ab-heard-text').textContent).toMatch(/Nothing/);
    expect(maybe('ab-heard-count')).toBeNull();
  });

  it('stops the answer being played before the microphone opens', async () => {
    const q = dealt(WHOLE)[0];
    await start();
    await buildAnswer(q);
    (TTS.stop as unknown as ReturnType<typeof vi.fn>).mockClear();
    click(byTestId('ab-mic'));
    expect(TTS.stop).toHaveBeenCalled();
    expect(mic.started).toBe(1);
  });

  it('says why Say it is off when the browser cannot hear, and still lets the learner carry on', async () => {
    mic.supported = false;
    const q = dealt(WHOLE)[0];
    await start();
    await buildAnswer(q);
    expect(maybe('ab-mic')).toBeNull();
    expect(byTestId('ab-no-stt').textContent).toMatch(/Say it is off/);
    click(byTestId('ab-next'));
    await flush();
    expect(byTestId('ab-progress').textContent).toBe('Answer 2 of 5');
  });
});

describe('Answer Builder: a round', () => {
  it('goes through five answers to the summary, and keeps its record', async () => {
    const round = dealt(WHOLE);
    await start();
    for (let i = 0; i < 5; i++) {
      expect(byTestId('ab-progress').textContent).toBe(`Answer ${i + 1} of 5`);
      expect(byTestId('ab-question').textContent).toBe(round[i].fr);
      await buildAnswer(round[i]);
      expect(byTestId('ab-next').textContent).toContain(i === 4 ? 'See the round' : 'Next answer');
      click(byTestId('ab-next'));
      await flush();
    }
    expect(byTestId('ab-round-title').textContent).toBe('5 answers built');
    expect(byTestId('ab-none-mixed').textContent).toMatch(/No part was mixed up/);
    expect(within(byTestId('ab-answers')).getAllByRole('listitem')).toHaveLength(5);
    expect(maybe('ab-practise')).toBeNull();
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.answerBuilder)!);
    expect(stored.built).toBe(5);
    expect(stored.recent).toEqual(round.map(q => q.promptId));
    expect(stored.tries.opinion).toEqual([0, 0, 0, 0, 0]);
  });

  it('writes nothing outside its own key: no XP, no Session, no streak', async () => {
    const round = dealt(WHOLE);
    seedSetup(WHOLE);
    const before = Object.keys(localStorage).sort();
    renderScreen();
    await flush();
    click(byTestId('ab-start'));
    await flush();
    await buildAnswer(round[0]);
    click(byTestId('ab-next'));
    await flush();
    expect(Object.keys(localStorage).sort()).toEqual(before);
  });

  it('names the parts that were mixed up and offers to practise the worst one', async () => {
    const round = dealt(WHOLE);
    await start();
    for (let i = 0; i < 5; i++) {
      if (i < 3) {
        // a wrong linking word first, in three of the five answers
        await buildAnswer(round[i], ['opinion', 'reason', 'example', 'timeFrame']);
        click(cardWith(round[i].offers.connective.find(c => c.trap !== null)!.fr));
      }
      await buildAnswer(round[i], i < 3 ? ['connective'] : BUILD_ORDER);
      click(byTestId('ab-next'));
      await flush();
    }
    expect(within(byTestId('ab-mixed')).getAllByRole('listitem')).toHaveLength(1);
    expect(byTestId('ab-mixed').textContent).toContain('Linking word');
    expect(byTestId('ab-mixed').textContent).toContain('mixed up in 3 of 5');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.answerBuilder)!).tries.connective).toEqual([1, 1, 1, 0, 0]);
    expect(byTestId('ab-practise').textContent).toBe('Practise linking word');

    click(byTestId('ab-practise'));
    await flush();
    expect(byTestId('ab-progress').textContent).toBe('Answer 1 of 8');
    // the other four parts are given: only the linking word is left to choose
    expect(byTestId('ab-choose').textContent).toBe('Choose the linking word');
    expect(byTestId('ab-count').textContent).toBe('4');
    expect(byTestId('ab-row-opinion').textContent).toContain('Given');
  });

  it('can be ended early: the answers built so far are kept, and an empty round just goes back', async () => {
    const round = dealt(WHOLE);
    await start();
    click(byTestId('ab-end'));
    expect(byTestId('ab-finish')).toBeTruthy();
    click(byTestId('ab-stay'));
    expect(byTestId('ab-progress').textContent).toBe('Answer 1 of 5');
    click(byTestId('ab-end'));
    click(byTestId('ab-finish'));
    await flush();
    expect(byTestId('ab-start')).toBeTruthy(); // nothing built: back to setup

    // the second round avoids what the first one dealt
    const second = createRound(WHOLE, seededRandom(SEED), round.map(q => q.promptId));
    expect(second.some(q => round.some(r => r.promptId === q.promptId))).toBe(false);
    click(byTestId('ab-start'));
    await flush();
    await buildAnswer(second[0]);
    click(byTestId('ab-end'));
    click(byTestId('ab-finish'));
    await flush();
    expect(byTestId('ab-round-title').textContent).toBe('1 answer built');
  });

  it('plays the learner’s own answer back from the summary', async () => {
    const round = dealt(WHOLE);
    await start();
    for (let i = 0; i < 5; i++) {
      await buildAnswer(round[i]);
      click(byTestId('ab-next'));
      await flush();
    }
    const play = within(byTestId('ab-answers')).getAllByRole('button')[0];
    click(play);
    await flush();
    expect(speak.mock.calls[speak.mock.calls.length - 1]?.[0]).toBe(answerText({ q: round[0], placed: Object.fromEntries(BUILD_ORDER.map(k => [k, rightCard(round[0], k)])), wrong: {} }));
  });

  it('goes back to Explore from setup', async () => {
    renderScreen();
    await flush();
    click(screen.getByText('Back to Explore'));
    expect(screen.getByText('Explore hub')).toBeTruthy();
  });
});
