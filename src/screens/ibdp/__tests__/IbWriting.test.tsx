// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../../../context/AppContext', async () => ({ useApp: (await import('../../../features/ibdp/__tests__/testStore')).useStoreApp }));
vi.mock('../../../components/TopContextBar', () => ({ TopContextBar: ({ title, onBack }: { title: string; onBack?: () => void }) => <header>{title}<button onClick={onBack}>Back</button></header> }));
vi.mock('../../../lib/useBackHandler', () => ({ useBackHandler: (h: () => boolean, active: boolean) => { (globalThis as { __back?: unknown }).__back = { h, active }; } }));
vi.mock('../../../components/layout/shellChrome', () => ({ useHideDock: () => {} }));
const feedback = vi.fn();
vi.mock('../../../features/ibdp/ibdpApi', async () => {
  const actual = await vi.importActual<typeof import('../../../features/ibdp/ibdpApi')>('../../../features/ibdp/ibdpApi');
  return { ...actual, ibdpPaper1Feedback: (r: unknown) => feedback(r) };
});

import { IbWriting } from '../IbWriting';
import { IbdpApiError } from '../../../features/ibdp/ibdpApi';
import { THEMES, bandKey } from '../../../domain/ibdp';
import { paper1TasksFor } from '../../../data/ibdp/paper1Tasks';
import { TEXT_TYPE_CARD_LABEL, textTypeCardById } from '../../../data/ibdp/textTypeConventions';
import { wordCount } from '../../../features/ibdp/extracts';
import { discardPaper1Draft, loadPaper1Draft, paper1DraftRaw, resetPaper1DraftStoreForTests, savePaper1Draft } from '../../../features/ibdp/paper1DraftStore';
import { setStorageScope } from '../../../services/persistence/storage';
import { loadReducer, resetStore } from '../../../features/ibdp/__tests__/testStore';

const profile = (series: 'may' | 'november', year: number, level: 'SL' | 'HL' = 'SL') => ({ level, session: { series, year } });
const view = () => render(
  <MemoryRouter initialEntries={['/ib/writing']}>
    <Routes>
      <Route path="/ib/writing" element={<IbWriting />} />
      <Route path="/ib" element={<div data-testid="ib-hub-stub" />} />
      <Route path="/login" element={<div data-testid="login-stub" />} />
    </Routes>
  </MemoryRouter>,
);

beforeAll(loadReducer);
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(new Date(2026, 11, 5));
  localStorage.clear();
  resetPaper1DraftStoreForTests();
  setStorageScope('user-1');
  feedback.mockReset();
  resetStore({ examProgramme: 'ibdp', ibdpProfile: profile('may', 2028) });
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

const advance = (ms: number) => act(async () => { vi.advanceTimersByTime(ms); });
/** setTimeout is real here (only Date and the intervals are faked), so the 600 ms autosave debounce needs real time. */
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 700)); });
const flush = () => act(async () => { await Promise.resolve(); });
const text = () => document.body.textContent ?? '';

const FR_TEXT = 'Chers élèves, je vous écris pour vous parler du sommeil et de ses bienfaits sur la santé de tous les jeunes.';

/** Picks the first offered task and its first text type, then starts writing. */
function startWriting(typeIndex = 0) {
  const option = screen.getAllByTestId(/^paper1-option-p1-/)[0];
  const taskId = option.getAttribute('data-testid')!.replace('paper1-option-', '');
  fireEvent.click(screen.getByTestId(`paper1-choose-${taskId}`));
  const task = paper1TasksFor('SL').find((t) => t.id === taskId)!;
  fireEvent.click(screen.getByTestId(`paper1-type-${task.textTypes[typeIndex]}`));
  fireEvent.click(screen.getByTestId('paper1-start'));
  return task;
}
const type = (value: string) => fireEvent.change(screen.getByTestId('paper1-text'), { target: { value } });

describe('IbWriting — guard', () => {
  it('sends a non-IB learner, a missing profile and a not-covered or past session back to the hub', () => {
    for (const store of [
      { examProgramme: 'igcse0520', ibdpProfile: profile('may', 2028) },
      { examProgramme: 'ibdp', ibdpProfile: null },
      { examProgramme: 'ibdp', ibdpProfile: profile('may', 2029) },
      { examProgramme: 'ibdp', ibdpProfile: profile('may', 2026) },
    ]) {
      resetStore(store);
      const { unmount } = view();
      expect(screen.getByTestId('ib-hub-stub')).toBeTruthy();
      unmount();
    }
  });
});

describe('IbWriting — pick', () => {
  it('offers three tasks from three different themes, each shown with its French theme name', () => {
    for (let i = 0; i < 5; i++) {
      const { unmount } = view();
      const options = screen.getAllByTestId(/^paper1-option-p1-/);
      expect(options).toHaveLength(3);
      const themes = options.map((o) => {
        const id = o.getAttribute('data-testid')!.replace('paper1-option-', '');
        return paper1TasksFor('SL').find((t) => t.id === id)!.themeId;
      });
      expect(new Set(themes).size).toBe(3);
      const names = screen.getAllByTestId('paper1-option-theme').map((n) => n.textContent);
      expect(names).toEqual(themes.map((id) => THEMES.find((t) => t.id === id)!.french.name));
      unmount();
    }
  });

  it('offers HL tasks at HL', () => {
    resetStore({ examProgramme: 'ibdp', ibdpProfile: profile('may', 2028, 'HL') });
    view();
    for (const o of screen.getAllByTestId(/^paper1-option-p1-/)) expect(o.getAttribute('data-testid')).toMatch(/-hl-/);
  });

  it('choosing a task offers its three text types; choosing one shows its card with the label', () => {
    view();
    const taskId = screen.getAllByTestId(/^paper1-option-p1-/)[0].getAttribute('data-testid')!.replace('paper1-option-', '');
    const task = paper1TasksFor('SL').find((t) => t.id === taskId)!;
    fireEvent.click(screen.getByTestId(`paper1-choose-${taskId}`));
    expect(screen.getAllByTestId(/^paper1-type-/)).toHaveLength(3);
    expect(screen.queryByTestId('text-type-card')).toBeNull();
    expect((screen.getByTestId('paper1-start') as HTMLButtonElement).disabled).toBe(true);
    for (const id of task.textTypes) {
      fireEvent.click(screen.getByTestId(`paper1-type-${id}`));
      const card = screen.getByTestId('text-type-card');
      expect(within(card).getByTestId('text-type-card-label').textContent).toBe(TEXT_TYPE_CARD_LABEL);
      expect(card.textContent).toContain(textTypeCardById(id).points[0].fr);
    }
    expect((screen.getByTestId('paper1-start') as HTMLButtonElement).disabled).toBe(false);
  });
});

describe('IbWriting — write', () => {
  it('shows the task, the chosen card with its label, and a plain French textarea', () => {
    view();
    const task = startWriting();
    expect(screen.getByTestId('paper1-task-prompt').textContent).toBe(task.fr);
    expect(screen.getByTestId('paper1-chosen-type').textContent).toBe(textTypeCardById(task.textTypes[0]).fr);
    expect(within(screen.getByTestId('paper1-write-card')).getByTestId('text-type-card-label').textContent).toBe(TEXT_TYPE_CARD_LABEL);
    const ta = screen.getByTestId('paper1-text') as HTMLTextAreaElement;
    expect(ta.getAttribute('lang')).toBe('fr');
    expect(ta.getAttribute('spellcheck')).toBe('false');
    expect(ta.getAttribute('autocorrect')).toBe('off');
    expect(ta.getAttribute('autocapitalize')).toBe('off');
    expect(ta.maxLength).toBe(6000);
  });

  it('counts down from 75 minutes at SL and 90 at HL, and says time is up at 0 without locking the text', async () => {
    view();
    startWriting();
    expect(screen.getByTestId('paper1-timer').textContent).toContain('75:00');
    type('Bonjour');
    await advance(60_000);
    expect(screen.getByTestId('paper1-timer').textContent).toContain('74:00');
    expect(screen.queryByTestId('paper1-time-up')).toBeNull();
    await advance(74 * 60_000);
    expect(screen.getByTestId('paper1-timer').textContent).toContain('0:00');
    expect(screen.getByTestId('paper1-time-up').textContent).toMatch(/Time is up/);
    const ta = screen.getByTestId('paper1-text') as HTMLTextAreaElement;
    expect(ta.disabled).toBe(false);
    expect(ta.value).toBe('Bonjour');
    type('Bonjour encore');
    expect((screen.getByTestId('paper1-text') as HTMLTextAreaElement).value).toBe('Bonjour encore');
    expect((screen.getByTestId('paper1-submit') as HTMLButtonElement).disabled).toBe(false);
  });

  it('HL starts at 90:00 with the HL range', () => {
    resetStore({ examProgramme: 'ibdp', ibdpProfile: profile('may', 2028, 'HL') });
    view();
    const option = screen.getAllByTestId(/^paper1-option-p1-/)[0];
    const id = option.getAttribute('data-testid')!.replace('paper1-option-', '');
    fireEvent.click(screen.getByTestId(`paper1-choose-${id}`));
    fireEvent.click(screen.getAllByTestId(/^paper1-type-/)[0]);
    fireEvent.click(screen.getByTestId('paper1-start'));
    expect(screen.getByTestId('paper1-timer').textContent).toContain('90:00');
    expect(screen.getByTestId('paper1-range').textContent).toContain('Guide range: 450–600 words');
  });

  it('counts words with the backend’s rule and shows the range neutrally, with no deduction wording', () => {
    view();
    startWriting();
    // The backend's own fixtures (backend/tests/test_ibdp_writing.py `test_count_words`).
    for (const [input, n] of [['L’école, c’est-à-dire — 42 % ! Oui.', 3], ['  un\n\ndeux\ttrois  ', 3], ['', 0]] as Array<[string, number]>) {
      expect(wordCount(input)).toBe(n);
      type(input);
      expect(screen.getByTestId('paper1-wordcount').textContent).toContain(`${n} ${n === 1 ? 'word' : 'words'}`);
    }
    expect(screen.getByTestId('paper1-range').textContent).toContain('Guide range: 250–400 words');
    for (const long of ['mot '.repeat(10), 'mot '.repeat(500)]) {
      type(long.slice(0, 2400));
      const chrome = ['paper1-wordcount', 'paper1-timer'].map((id) => screen.getByTestId(id).textContent).join(' ');
      expect(chrome).not.toMatch(/penal|deduct|too (long|short)|\blose\b|\blost\b|over the|under the|exceed|fail|mark/i);
    }
  });

  it('autosaves the text and the time into the account-scoped draft', async () => {
    view();
    const task = startWriting(1);
    expect(loadPaper1Draft()).toMatchObject({ level: 'SL', taskId: task.id, textTypeId: task.textTypes[1], text: '', elapsedSec: 0 });
    type('Un brouillon');
    await advance(5_000);
    await settle();
    expect(loadPaper1Draft()).toMatchObject({ text: 'Un brouillon', elapsedSec: 5 });
    expect(localStorage.getItem('frenchCoach_ibdpPaper1Draft::user-1')).toContain('Un brouillon');
  });

  it('resumes a saved draft straight into writing, with its time spent', () => {
    const task = paper1TasksFor('SL')[0];
    savePaper1Draft({ level: 'SL', taskId: task.id, textTypeId: task.textTypes[2], text: 'Déjà écrit', elapsedSec: 600 });
    view();
    expect((screen.getByTestId('paper1-text') as HTMLTextAreaElement).value).toBe('Déjà écrit');
    expect(screen.getByTestId('paper1-timer').textContent).toContain('65:00');
    expect(screen.getByTestId('paper1-chosen-type').textContent).toBe(textTypeCardById(task.textTypes[2]).fr);
  });

  it('ignores a draft for another level or an unknown task', () => {
    savePaper1Draft({ level: 'HL', taskId: 'p1-identities-hl-01', textTypeId: 'rapport', text: 'x', elapsedSec: 1 });
    view();
    expect(screen.getByTestId('paper1-pick')).toBeTruthy();
  });

  it('a save that fails says so, calmly, and keeps the text', async () => {
    view();
    startWriting();
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
    try {
      type('Texte');
      await waitFor(() => expect(screen.getByTestId('paper1-save-failed').textContent).toMatch(/could not keep a copy/));
    } finally { spy.mockRestore(); }
    expect((screen.getByTestId('paper1-text') as HTMLTextAreaElement).value).toBe('Texte');
  });

  it('shows a calm note at the 6,000-character cap and never takes more', () => {
    view();
    startWriting();
    type('a'.repeat(6000));
    expect(screen.getByTestId('paper1-cap-note').textContent).toMatch(/6,000-character limit/);
    type('a'.repeat(6200));
    expect((screen.getByTestId('paper1-text') as HTMLTextAreaElement).value).toHaveLength(6000);
  });

  it('the Back handler asks before leaving while writing, and a plain Back does not on the pick screen', () => {
    view();
    const back = () => (globalThis as unknown as { __back: { h: () => boolean; active: boolean } }).__back;
    expect(back().active).toBe(false);
    expect(back().h()).toBe(false);
    startWriting();
    expect(back().active).toBe(true);
    act(() => { expect(back().h()).toBe(true); });
    expect(screen.getByText('Leave the writing studio?')).toBeTruthy();
    fireEvent.click(screen.getByTestId('paper1-leave'));
    expect(screen.getByTestId('ib-hub-stub')).toBeTruthy();
    expect(loadPaper1Draft()).not.toBeNull();
  });

  it('“Start a new task” asks before discarding a non-empty draft, and does not ask for an empty one', () => {
    view();
    startWriting();
    fireEvent.click(screen.getByTestId('paper1-new'));
    expect(screen.getByTestId('paper1-pick')).toBeTruthy(); // empty: no question
    expect(loadPaper1Draft()).toBeNull();

    startWriting();
    type('Du texte');
    fireEvent.click(screen.getByTestId('paper1-new'));
    expect(screen.getByText('Start a new task?')).toBeTruthy();
    expect(screen.queryByTestId('paper1-pick')).toBeNull();
    fireEvent.click(screen.getByText('Keep my draft'));
    expect((screen.getByTestId('paper1-text') as HTMLTextAreaElement).value).toBe('Du texte');
    fireEvent.click(screen.getByTestId('paper1-new'));
    fireEvent.click(screen.getByTestId('paper1-new-confirm'));
    expect(screen.getByTestId('paper1-pick')).toBeTruthy();
    expect(loadPaper1Draft()).toBeNull();
  });

  it('an unreadable stored draft is not written over: the pick screen says so and offers to discard it', async () => {
    localStorage.setItem('frenchCoach_ibdpPaper1Draft::user-1', '{not json');
    view();
    expect(screen.getByTestId('paper1-unreadable')).toBeTruthy();
    startWriting();
    type('Texte');
    await waitFor(() => expect(screen.getByTestId('paper1-save-failed')).toBeTruthy());
    expect(localStorage.getItem('frenchCoach_ibdpPaper1Draft::user-1')).toBe('{not json');
  });
});

describe('IbWriting — feedback', () => {
  const fb = (over: Record<string, unknown> = {}) => ({
    edition: 'LB2020',
    scope_note: 'Practice feedback on one Paper 1 response.',
    measures: { words: 20, range: { min: 250, max: 400 }, inside_range: false, paragraphs: 1 },
    task_fit: { context: { verdict: 'met', quote: 'je vous écris', why: 'ok' }, purpose: { verdict: 'met', quote: null, why: 'ok' }, audience: { verdict: 'met', quote: null, why: 'ok' }, text_type: { verdict: 'unclear', quote: null, why: '' } },
    context_note: false,
    criteria: [
      { criterion: 'A', status: 'banded', band_key: bandKey('paper1', 'SL', 'A', 2), evidence: [], next_step: 'a' },
      { criterion: 'B', status: 'banded', band_key: bandKey('paper1', 'SL', 'B', 2), evidence: [], next_step: 'b' },
      { criterion: 'C', status: 'banded', band_key: bandKey('paper1', 'SL', 'C', 2), evidence: [], next_step: 'c' },
    ],
    coaching: 'Keep going.',
    marks: { A: 8, B: 8, C: 4 },
    model_used: 'groq',
    ...over,
  });

  it('sends exactly the backend model’s request body', async () => {
    feedback.mockResolvedValue(fb());
    view();
    const task = startWriting(1);
    type(FR_TEXT);
    await advance(3_000);
    fireEvent.click(screen.getByTestId('paper1-submit'));
    await flush();
    expect(feedback).toHaveBeenCalledTimes(1);
    const body = feedback.mock.calls[0][0];
    expect(Object.keys(body).sort()).toEqual(['edition', 'elapsed_sec', 'level', 'request_id', 'response', 'task']);
    expect(Object.keys(body.task).sort()).toEqual(['id', 'prompt', 'text_type_id', 'text_type_name', 'theme_id']);
    expect(body).toMatchObject({
      level: 'SL', edition: 'LB2020', response: FR_TEXT, elapsed_sec: 3,
      task: { id: task.id, theme_id: task.themeId, prompt: task.fr, text_type_id: task.textTypes[1], text_type_name: textTypeCardById(task.textTypes[1]).fr },
    });
    expect(typeof body.request_id).toBe('string');
    expect(body.task.prompt.length).toBeLessThanOrEqual(900);
    expect(body.task.text_type_name.length).toBeLessThanOrEqual(60);
    expect(body.response.length).toBeLessThanOrEqual(6000);
  });

  it('shows task fit before the criteria, never a mark, and keeps the draft', async () => {
    feedback.mockResolvedValue(fb());
    view();
    startWriting();
    type(FR_TEXT);
    fireEvent.click(screen.getByTestId('paper1-submit'));
    await flush();
    const feedbackView = await screen.findByTestId('paper1-feedback');
    expect(feedbackView.querySelector('[data-testid="task-fit"]')!.compareDocumentPosition(feedbackView.querySelector('[data-testid="criterion-A"]')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(text()).not.toMatch(/\b\d+\s*\/\s*\d+\b|\bmarks?:|\bgrade\b|\bscore\b/i);
    expect(loadPaper1Draft()?.text).toBe(FR_TEXT);
    fireEvent.click(screen.getByTestId('paper1-edit'));
    expect((screen.getByTestId('paper1-text') as HTMLTextAreaElement).value).toBe(FR_TEXT);
  });

  it('quotes the p.35 note only when the response flags it', async () => {
    feedback.mockResolvedValue(fb({ context_note: true }));
    view();
    startWriting();
    type(FR_TEXT);
    fireEvent.click(screen.getByTestId('paper1-submit'));
    await flush();
    expect(await screen.findByTestId('context-note')).toBeTruthy();
  });

  it('a not-judged response explains itself', async () => {
    feedback.mockResolvedValue(fb({ model_used: 'none', coaching: 'Write more.' }));
    view();
    startWriting();
    type('Trop court');
    fireEvent.click(screen.getByTestId('paper1-submit'));
    await flush();
    expect(await screen.findByTestId('paper1-not-judged')).toBeTruthy();
    expect(screen.queryByTestId('criterion-A')).toBeNull();
  });

  it('maps a daily limit, a guest limit and an outage; a retry reuses the request id; changed text gets a new one', async () => {
    feedback.mockRejectedValueOnce(new IbdpApiError('daily_limit', 'You have used today’s IB practice allowance. It resets at midnight India time.'));
    view();
    startWriting();
    type(FR_TEXT);
    fireEvent.click(screen.getByTestId('paper1-submit'));
    await flush();
    expect((await screen.findByTestId('paper1-error')).textContent).toContain('today’s IB practice allowance');
    expect(screen.queryByTestId('paper1-retry')).toBeNull();
    fireEvent.click(screen.getByTestId('paper1-back-to-draft'));
    expect((screen.getByTestId('paper1-text') as HTMLTextAreaElement).value).toBe(FR_TEXT);

    feedback.mockRejectedValueOnce(new IbdpApiError('unavailable', 'The AI examiner could not be reached.'));
    fireEvent.click(screen.getByTestId('paper1-submit'));
    await flush();
    await screen.findByTestId('paper1-retry');
    feedback.mockResolvedValueOnce(fb());
    fireEvent.click(screen.getByTestId('paper1-retry'));
    await flush();
    await screen.findByTestId('paper1-feedback');
    const ids = feedback.mock.calls.map((c) => c[0].request_id);
    expect(ids[1]).toBe(ids[2]);

    fireEvent.click(screen.getByTestId('paper1-edit'));
    type(`${FR_TEXT} Merci.`);
    feedback.mockRejectedValueOnce(new IbdpApiError('guest_limit', 'You have used today’s free guest practice. Sign in to keep going.'));
    fireEvent.click(screen.getByTestId('paper1-submit'));
    await flush();
    await screen.findByTestId('paper1-error');
    expect(feedback.mock.calls[3][0].request_id).not.toBe(ids[2]);
    fireEvent.click(screen.getByText('Sign in'));
    expect(screen.getByTestId('login-stub')).toBeTruthy();
  });
});

describe('IbWriting — other tabs, stale drafts, leaving', () => {
  const KEY = 'frenchCoach_ibdpPaper1Draft::user-1';
  const resumable = () => {
    const task = paper1TasksFor('SL')[0];
    const d = { level: 'SL' as const, taskId: task.id, textTypeId: task.textTypes[0], text: 'Mon texte', elapsedSec: 10 };
    savePaper1Draft(d);
    return d;
  };
  const fromElsewhere = (d: object) => { localStorage.setItem(KEY, JSON.stringify(d)); window.dispatchEvent(new StorageEvent('storage', { key: KEY })); };

  it('another tab’s newer draft is not overwritten: this tab stops saving, says so, and loads the latest on request', async () => {
    const d = resumable();
    view();
    const theirs = { ...d, text: 'Version de l’onglet B', elapsedSec: 99 };
    await act(async () => { fromElsewhere(theirs); });
    expect(screen.getByTestId('paper1-conflict').textContent).toContain('This draft was changed in another tab.');
    type('Mon texte, suite');
    await settle();
    await advance(20_000);
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(theirs);
    fireEvent.click(screen.getByTestId('paper1-load-latest'));
    expect(screen.queryByTestId('paper1-conflict')).toBeNull();
    expect((screen.getByTestId('paper1-text') as HTMLTextAreaElement).value).toBe('Version de l’onglet B');
    type('Version de l’onglet B, suite');
    await settle();
    expect(loadPaper1Draft()?.text).toBe('Version de l’onglet B, suite');
  });

  it('a draft discarded in another tab is not resurrected by this one', async () => {
    resumable();
    view();
    await act(async () => { localStorage.removeItem(KEY); window.dispatchEvent(new StorageEvent('storage', { key: KEY })); });
    expect(screen.getByTestId('paper1-conflict')).toBeTruthy();
    type('Du texte');
    await settle();
    expect(localStorage.getItem(KEY)).toBeNull();
    fireEvent.click(screen.getByTestId('paper1-load-latest'));
    expect(screen.getByTestId('paper1-pick')).toBeTruthy();
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('saves only when the text or choice changed: idle time writes nothing', async () => {
    resumable();
    view();
    const before = localStorage.getItem(KEY);
    const spy = vi.spyOn(Storage.prototype, 'setItem');
    try {
      await advance(60_000);
      await settle();
      expect(spy).not.toHaveBeenCalled();
    } finally { spy.mockRestore(); }
    expect(localStorage.getItem(KEY)).toBe(before);
    expect(paper1DraftRaw()).toBe(before);
  });

  it('a draft for the other level asks before it is replaced', () => {
    savePaper1Draft({ level: 'HL', taskId: 'p1-identities-hl-01', textTypeId: 'rapport', text: 'ancien', elapsedSec: 1 });
    view();
    expect(screen.getByTestId('paper1-stale')).toBeTruthy();
    const taskId = screen.getAllByTestId(/^paper1-option-p1-/)[0].getAttribute('data-testid')!.replace('paper1-option-', '');
    fireEvent.click(screen.getByTestId(`paper1-choose-${taskId}`));
    fireEvent.click(screen.getAllByTestId(/^paper1-type-/)[0]);
    fireEvent.click(screen.getByTestId('paper1-start'));
    expect(screen.getByText('Replace the saved draft?')).toBeTruthy();
    expect(loadPaper1Draft()?.text).toBe('ancien');
    fireEvent.click(screen.getByText('Go back'));
    expect(loadPaper1Draft()?.text).toBe('ancien');
    fireEvent.click(screen.getByTestId('paper1-start'));
    fireEvent.click(screen.getByTestId('paper1-replace-confirm'));
    expect(screen.getByTestId('paper1-write')).toBeTruthy();
    expect(loadPaper1Draft()).toMatchObject({ level: 'SL', taskId });
  });

  it('the leave dialog is truthful: saved, not saved (quota), unreadable, and changed elsewhere', async () => {
    const note = () => screen.getByTestId('paper1-leave-note').textContent;
    const askLeave = () => { act(() => { (globalThis as unknown as { __back: { h: () => boolean } }).__back.h(); }); };
    resumable();
    view();
    askLeave();
    expect(note()).toMatch(/is saved on this device/);
    cleanup();

    resumable();
    view();
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
    try { type('Autre texte'); await settle(); } finally { spy.mockRestore(); }
    askLeave();
    expect(note()).toMatch(/could not keep a copy[\s\S]*lost/);
    cleanup();

    discardPaper1Draft();
    localStorage.setItem(KEY, '{not json');
    resetPaper1DraftStoreForTests();
    view();
    startWriting();
    askLeave();
    expect(note()).toMatch(/could not be read[\s\S]*lost/);
    cleanup();

    localStorage.removeItem(KEY);
    resetPaper1DraftStoreForTests();
    const d = resumable();
    view();
    await act(async () => { fromElsewhere({ ...d, text: 'ailleurs' }); });
    askLeave();
    expect(note()).toMatch(/changed in another tab[\s\S]*lost/);
  });
});
