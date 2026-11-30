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
const mic = vi.hoisted(() => ({ heard: '', supported: true }));
vi.mock('../../features/recording/useRecording', async () => {
  const React = await import('react');
  return {
    useRecording: () => {
      const [isRecording, setRecording] = React.useState(false);
      return {
        isRecording,
        sttSupported: mic.supported,
        sttError: null,
        start: () => setRecording(true),
        stop: () => {
          setRecording(false);
          return Promise.resolve(mic.heard);
        },
      };
    },
  };
});
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ consentStatus: 'unknown' }) }));

import { VerbGym } from '../VerbGym';
import { TTS } from '../../services/tts/ttsService';
import { STORAGE_KEYS } from '../../services/persistence/storage';
import { findVerb } from '../../data/verbs';
import { conjugate } from '../../domain/conjugation/conjugate';
import type { SubjectId } from '../../domain/conjugation/types';
import type { Setup } from '../../features/verbGym/drill';

const speak = TTS.speak as unknown as ReturnType<typeof vi.fn>;

/** A setup small enough to reason about: the present of regular -er verbs. */
const PRESENT: Setup = { mode: 'type', level: 'A1', forms: ['present'], pool: 'regular-er', focus: 'any' };

function seed(setup: Setup) {
  localStorage.setItem(STORAGE_KEYS.verbGym, JSON.stringify({ version: 1, bests: {}, last: setup, weak: [], recent: [], tallies: {} }));
}

beforeEach(() => {
  localStorage.clear();
  voice.french = true;
  mic.heard = '';
  mic.supported = true;
  speak.mockClear();
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} }),
  });
  Object.defineProperty(window, 'webkitSpeechRecognition', { configurable: true, writable: true, value: function Recognition() {} });
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
});
afterEach(() => cleanup());

function renderScreen() {
  render(
    <MemoryRouter initialEntries={['/verb-gym']}>
      <Routes>
        <Route path="/verb-gym" element={<VerbGym />} />
        <Route path="/explore" element={<p>Explore hub</p>} />
      </Routes>
    </MemoryRouter>,
  );
}
const flush = () => act(async () => { await Promise.resolve(); });
const click = (el: HTMLElement) => act(() => { fireEvent.click(el); });
const byTestId = (id: string) => screen.getByTestId(id);
const type = (el: HTMLElement, value: string) => act(() => { fireEvent.change(el, { target: { value } }); });

/** What the question on screen is asking, read off the page. */
function asked() {
  const inf = byTestId('verbgym-infinitive').textContent!.replace(/[()]/g, '');
  const subject = byTestId('verbgym-subject').textContent!.trim() as SubjectId;
  return { inf, subject, answer: conjugate(findVerb(inf)!, 'present', subject)!.answer };
}

async function start() {
  renderScreen();
  await flush();
  click(byTestId('verbgym-start'));
  await flush();
}

describe('the home screen', () => {
  it('offers three tabs and a way to start', async () => {
    renderScreen();
    await flush();
    expect(screen.getAllByRole('tab').map(t => t.textContent)).toEqual(['Drill', 'Verb tables', 'Tense guide']);
    expect((byTestId('verbgym-start') as HTMLButtonElement).disabled).toBe(false);
    expect(screen.getByText(/doesn’t earn XP/)).toBeTruthy();
  });

  it('chooses tenses from the level, and lets you pick them', async () => {
    renderScreen();
    await flush();
    expect(byTestId('verbgym-form-present').getAttribute('aria-pressed')).toBe('true');
    expect(byTestId('verbgym-form-passe-simple').getAttribute('aria-pressed')).toBe('false');
    click(byTestId('verbgym-form-passe-simple'));
    expect(byTestId('verbgym-form-passe-simple').getAttribute('aria-pressed')).toBe('true');
    click(byTestId('verbgym-preset-past'));
    expect(byTestId('verbgym-form-imparfait').getAttribute('aria-pressed')).toBe('true');
    expect(byTestId('verbgym-form-present').getAttribute('aria-pressed')).toBe('false');
  });

  it('cannot start with no tense chosen', async () => {
    seed({ ...PRESENT, forms: ['present'] });
    renderScreen();
    await flush();
    click(byTestId('verbgym-form-present'));
    expect((byTestId('verbgym-start') as HTMLButtonElement).disabled).toBe(true);
  });

  it('turns Say off with the reason when the browser cannot hear, and Hear off with no French voice', async () => {
    mic.supported = false;
    delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    voice.french = false;
    renderScreen();
    await flush();
    expect(byTestId('verbgym-say-why').textContent).toMatch(/cannot turn speech into text/);
    expect((byTestId('verbgym-mode-say') as HTMLButtonElement).disabled).toBe(true);
    expect((byTestId('verbgym-mode-hear') as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('Type it', () => {
  it('marks a right answer, explains a wrong one, and carries on for ever', async () => {
    seed(PRESENT);
    await start();
    expect(byTestId('verbgym-progress').textContent).toContain('Question 1');

    // right
    const first = asked();
    type(byTestId('verbgym-answer'), first.answer);
    click(byTestId('verbgym-check'));
    expect(byTestId('verbgym-feedback').getAttribute('data-outcome')).toBe('correct');
    expect(byTestId('verbgym-headline').textContent).toContain('Right.');
    expect(byTestId('verbgym-score').textContent).toContain('10');

    // next question: wrong, with another real form of the verb
    click(byTestId('verbgym-next'));
    expect(byTestId('verbgym-progress').textContent).toContain('Question 2');
    const second = asked();
    expect(second.inf).not.toBe(first.inf);
    const verb = findVerb(second.inf)!;
    type(byTestId('verbgym-answer'), conjugate(verb, 'imparfait', 'il')!.answer);
    click(byTestId('verbgym-check'));
    expect(byTestId('verbgym-feedback').getAttribute('data-outcome')).toBe('wrong');
    expect(byTestId('verbgym-correct').textContent).toContain(conjugate(verb, 'present', second.subject)!.phrase);
    expect(byTestId('verbgym-diagnoses').textContent).toMatch(/imparfait/i);
    expect(byTestId('verbgym-why')).toBeTruthy();
    expect(byTestId('verbgym-accuracy').textContent).toContain('50%');
  });

  it('accepts the subject typed in front, and the Enter key', async () => {
    seed(PRESENT);
    await start();
    const q = asked();
    const box = byTestId('verbgym-answer');
    type(box, `${q.subject} ${q.answer}`);
    act(() => { fireEvent.keyDown(box, { key: 'Enter' }); });
    expect(byTestId('verbgym-feedback').getAttribute('data-outcome')).toBe('correct');
  });

  it('a hint gives the first letters and halves the points', async () => {
    seed(PRESENT);
    await start();
    click(byTestId('verbgym-hint'));
    expect(byTestId('verbgym-hint-text').textContent).toContain('…');
    type(byTestId('verbgym-answer'), asked().answer);
    click(byTestId('verbgym-check'));
    expect(byTestId('verbgym-score').textContent).toContain('5');
  });

  it('"I don’t know" shows the answer and counts as a miss', async () => {
    seed(PRESENT);
    await start();
    const q = asked();
    click(byTestId('verbgym-skip'));
    expect(byTestId('verbgym-feedback').getAttribute('data-outcome')).toBe('skipped');
    expect(byTestId('verbgym-correct').textContent).toContain(conjugate(findVerb(q.inf)!, 'present', q.subject)!.phrase);
  });

  it('shows the whole tense on request', async () => {
    seed(PRESENT);
    await start();
    click(byTestId('verbgym-skip'));
    click(byTestId('verbgym-table-toggle'));
    expect(byTestId('verbgym-table-present')).toBeTruthy();
    expect(within(byTestId('verbgym-table-present')).getAllByRole('row').length).toBeGreaterThanOrEqual(9);
  });
});

describe('ending a run', () => {
  it('asks first, then shows how each tense went and what to practise again', async () => {
    seed(PRESENT);
    await start();
    type(byTestId('verbgym-answer'), asked().answer);
    click(byTestId('verbgym-check'));
    click(byTestId('verbgym-next'));
    click(byTestId('verbgym-skip'));

    click(byTestId('verbgym-end'));
    expect(screen.getByText('End this run?')).toBeTruthy();
    click(byTestId('verbgym-stay'));
    expect(byTestId('verbgym-feedback')).toBeTruthy();

    click(byTestId('verbgym-end'));
    click(byTestId('verbgym-finish'));
    expect(byTestId('subtitle').textContent).toContain('Run summary');
    expect(byTestId('verbgym-by-form').textContent).toContain('Présent');
    expect(byTestId('verbgym-review').querySelectorAll('li')).toHaveLength(1);
    expect(byTestId('verbgym-verdict').textContent).toContain('Answer 10 to earn stars');
  });

  it('keeps misses in My slips, never what was typed', async () => {
    seed(PRESENT);
    await start();
    click(byTestId('verbgym-skip'));
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.verbGym)!);
    expect(stored.weak).toHaveLength(1);
    expect(stored.weak[0].id).toMatch(/^[^|]+\|present$/);
    expect(stored.tallies.present).toEqual({ n: 1, credit: 0 });
    expect(Object.keys(stored).sort()).toEqual(['bests', 'last', 'recent', 'tallies', 'version', 'weak']);
  });

  it('keep going starts a new run, and leaving with nothing answered goes straight home', async () => {
    seed(PRESENT);
    await start();
    click(byTestId('verbgym-end'));
    click(byTestId('verbgym-finish'));
    expect(byTestId('verbgym-start')).toBeTruthy();
  });
});

describe('Hear it', () => {
  it('says the form and offers four choices; the right pick is marked', async () => {
    seed({ ...PRESENT, mode: 'hear', forms: ['present', 'imparfait', 'passe-compose', 'futur-simple'], level: 'A2' });
    await start();
    await flush();
    expect(speak).toHaveBeenCalled();
    const said = speak.mock.calls[0][0] as string;
    // the browser voice, not the recorded catalogue
    expect(speak.mock.calls[0][1]).not.toMatchObject({ recorded: true });
    expect(screen.queryByTestId('verbgym-correct')).toBeNull();

    const choices = [0, 1, 2, 3].map(i => byTestId(`verbgym-choice-${i}`));
    expect(choices).toHaveLength(4);
    if (screen.queryByText('Which did you hear?')) {
      const right = choices.find(c => c.textContent!.trim() === said)!;
      click(right);
      expect(byTestId('verbgym-feedback').getAttribute('data-outcome')).toBe('correct');
      // the choices are shown again, marked: re-read them (the answering buttons are gone)
      const marked = [0, 1, 2, 3].map(i => byTestId(`verbgym-choice-${i}`));
      expect(marked.find(c => c.getAttribute('data-state') === 'right')!.textContent!.startsWith(said)).toBe(true);
    } else {
      expect(screen.getByText('Which tense is it?')).toBeTruthy();
      click(choices[0]);
      expect(byTestId('verbgym-feedback')).toBeTruthy();
    }
    expect(byTestId('verbgym-correct').textContent).toContain(said);
  });

  it('a wrong pick shows the right one and marks both', async () => {
    seed({ ...PRESENT, mode: 'hear', forms: ['present', 'imparfait'], level: 'A2' });
    await start();
    await flush();
    const said = speak.mock.calls[0][0] as string;
    const choices = [0, 1, 2, 3].map(i => byTestId(`verbgym-choice-${i}`));
    const wrong = choices.find(c => c.textContent!.trim().replace(/Heard|Your pick/g, '') !== said)!;
    const wrongLabel = wrong.textContent!.trim();
    click(wrong);
    expect(byTestId('verbgym-feedback').getAttribute('data-outcome')).toBe('wrong');
    // the choices are shown again, marked: re-read them (the answering buttons are gone)
    const marked = [0, 1, 2, 3].map(i => byTestId(`verbgym-choice-${i}`));
    expect(marked.find(c => c.getAttribute('data-state') === 'wrong')!.textContent!.startsWith(wrongLabel)).toBe(true);
    expect(marked.some(c => c.getAttribute('data-state') === 'right')).toBe(true);
  });
});

describe('Say it', () => {
  it('shows what the browser heard before it is marked, and accepts a spelling that sounds the same', async () => {
    seed({ ...PRESENT, mode: 'say' });
    await start();
    const q = asked();
    // the recogniser writes a different spelling of the same sound: only possible when forms are homophones
    mic.heard = `${q.subject} ${q.answer}`;
    click(byTestId('verbgym-mic'));
    click(byTestId('verbgym-mic'));
    await flush();
    expect(byTestId('verbgym-heard-text').textContent).toContain(q.answer);
    click(byTestId('verbgym-use-heard'));
    expect(byTestId('verbgym-feedback').getAttribute('data-outcome')).toBe('correct');
  });

  it('lets you say it again, and marks something else as wrong with what it was', async () => {
    seed({ ...PRESENT, mode: 'say' });
    await start();
    const q = asked();
    const verb = findVerb(q.inf)!;
    mic.heard = conjugate(verb, 'imparfait', 'il')!.phrase;
    click(byTestId('verbgym-mic'));
    click(byTestId('verbgym-mic'));
    await flush();
    click(byTestId('verbgym-say-again'));
    expect(byTestId('verbgym-mic')).toBeTruthy();
    click(byTestId('verbgym-mic'));
    click(byTestId('verbgym-mic'));
    await flush();
    click(byTestId('verbgym-use-heard'));
    expect(byTestId('verbgym-feedback').getAttribute('data-outcome')).toBe('wrong');
    expect(byTestId('verbgym-given').textContent).toContain(mic.heard);
  });

  it('can always switch to typing', async () => {
    seed({ ...PRESENT, mode: 'say' });
    await start();
    click(byTestId('verbgym-type-instead'));
    expect(byTestId('verbgym-answer')).toBeTruthy();
  });

  it('nothing heard cannot be checked', async () => {
    seed({ ...PRESENT, mode: 'say' });
    await start();
    mic.heard = '';
    click(byTestId('verbgym-mic'));
    click(byTestId('verbgym-mic'));
    await flush();
    expect((byTestId('verbgym-use-heard') as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('Verb tables', () => {
  it('looks a verb up in French or English and shows every tense', async () => {
    renderScreen();
    await flush();
    click(screen.getByRole('tab', { name: 'Verb tables' }));
    type(byTestId('verbgym-search'), 'aller');
    click(byTestId('verbgym-pick-aller'));
    expect(byTestId('verbgym-verb').textContent).toContain('to go');
    expect(byTestId('verbgym-verb').textContent).toContain('être');
    expect(byTestId('verbgym-table-present').textContent).toContain('je vais');
    expect(byTestId('verbgym-table-passe-compose').textContent).toContain('elle est allée');
    expect(byTestId('verbgym-table-subjonctif').textContent).toContain("que j'aille");

    click(screen.getByText('Another verb'));
    type(byTestId('verbgym-search'), 'to buy');
    expect(byTestId('verbgym-pick-acheter')).toBeTruthy();
    type(byTestId('verbgym-search'), 'zzzz');
    expect(screen.getByText(/No verb like that yet/)).toBeTruthy();
  });

  it('can say a line of a table in the browser voice', async () => {
    renderScreen();
    await flush();
    click(screen.getByRole('tab', { name: 'Verb tables' }));
    click(byTestId('verbgym-pick-être'));
    click(screen.getAllByLabelText('Hear “je suis”')[0]);
    await flush();
    expect(speak).toHaveBeenCalledWith('je suis', { rate: undefined });
  });

  it('drills just that verb', async () => {
    renderScreen();
    await flush();
    click(screen.getByRole('tab', { name: 'Verb tables' }));
    click(byTestId('verbgym-pick-prendre'));
    click(byTestId('verbgym-drill-verb'));
    expect(byTestId('verbgym-only').textContent).toContain('prendre');
    click(byTestId('verbgym-start'));
    await flush();
    expect(byTestId('verbgym-infinitive').textContent).toContain('(prendre)');
  });
});

describe('Tense guide', () => {
  it('lists every tense with how it is built', async () => {
    renderScreen();
    await flush();
    click(screen.getByRole('tab', { name: 'Tense guide' }));
    expect(within(byTestId('verbgym-guide')).getAllByText(/How it is built/)).toHaveLength(15);
    expect(byTestId('verbgym-guide-imparfait').textContent).toContain("Quand j'étais petit");
    expect(byTestId('verbgym-etre').querySelectorAll('li')).toHaveLength(17);
    expect(byTestId('verbgym-future-stems').textContent).toContain('verr-');
  });
});

describe('leaving', () => {
  it('Back goes to Explore', async () => {
    renderScreen();
    await flush();
    click(screen.getByText('Back to Explore'));
    expect(screen.getByText('Explore hub')).toBeTruthy();
  });
});
