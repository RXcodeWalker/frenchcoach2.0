// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../../../context/AppContext', async () => ({ useApp: (await import('../../../features/ibdp/__tests__/testStore')).useStoreApp }));
vi.mock('../../../components/TopContextBar', () => ({ TopContextBar: ({ title, onBack }: { title: string; onBack?: () => void }) => <header>{title}<button onClick={onBack}>Back</button></header> }));
vi.mock('../../../lib/useBackHandler', () => ({ useBackHandler: (h: () => boolean, active: boolean) => { (globalThis as { __back?: unknown }).__back = { h, active }; } }));

vi.mock('../../../data/ibdp/listeningSets', async () => {
  const f = await import('../../../features/ibdp/paper2/__tests__/fixtures');
  return { listeningSetsFor: () => [f.FIXTURE_SET, f.FIXTURE_SET_2], LISTENING_SETS: [f.FIXTURE_SET, f.FIXTURE_SET_2] };
});
vi.mock('../../../features/ibdp/paper2/checker', () => ({
  buildLexicon: () => new Set<string>(),
  checkItem: (item: { id: string; marks: number; kind: string; appModel?: string; answer?: unknown }, response: unknown) => {
    const ok = item.kind === 'short-answer' || item.kind === 'gap-fill' ? response === item.appModel : item.kind === 'choose-n-true' ? false : response === item.answer;
    return { itemId: item.id, marks: ok ? item.marks : 0, max: item.marks, verdict: ok ? 'right' : 'wrong', reason: ok ? 'accepted' : response === '' || response === null ? 'blank' : 'no_match', model: '' };
  },
}));

const plays: { text: string; resolve: (r: 'completed' | 'stopped' | 'silent') => void; opts: { onFallback?: () => void; onSilent?: () => void } }[] = [];
const stop = vi.fn();
vi.mock('../../../features/ibdp/paper2/player', async () => {
  const actual = await vi.importActual<typeof import('../../../features/ibdp/paper2/player')>('../../../features/ibdp/paper2/player');
  return {
    ...actual,
    playListeningText: vi.fn((t: { id: string }, opts: { onFallback?: () => void }) => new Promise((resolve) => { plays.push({ text: t.id, resolve: resolve as never, opts }); })),
    stopListening: () => stop(),
  };
});
vi.mock('../../../services/tts/recordedVoice', () => ({ primeRecordedAudio: vi.fn(), recordedVoicesEnabled: () => false, playRecorded: vi.fn(), stopRecorded: vi.fn() }));

import { IbListening } from '../IbListening';
import { ASSESSMENT } from '../../../domain/ibdp';
import { NO_FRENCH_VOICE_NOTE, REGIONAL_VOICES_MISSING_NOTE } from '../../../features/ibdp/paper2/player';
import { loadReducer, resetStore } from '../../../features/ibdp/__tests__/testStore';

const profile = (level: 'SL' | 'HL' = 'SL') => ({ level, session: { series: 'may', year: 2028 } });
const view = () => render(
  <MemoryRouter initialEntries={['/ib/listening']}>
    <Routes>
      <Route path="/ib/listening" element={<IbListening />} />
      <Route path="/ib" element={<div data-testid="ib-hub-stub" />} />
    </Routes>
  </MemoryRouter>,
);

beforeAll(loadReducer);
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(new Date(2026, 11, 5));
  plays.length = 0;
  stop.mockClear();
  resetStore({ examProgramme: 'ibdp', ibdpProfile: profile() });
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

const advance = (ms: number) => act(async () => { vi.advanceTimersByTime(ms); });
const flush = () => act(async () => { await Promise.resolve(); });
const text = () => document.body.textContent ?? '';
const conduct = ASSESSMENT.SL.paper2.listeningConduct;
const READ = conduct.readingTimePerTextMinutes * 60 * 1000;
const PAUSE = conduct.pauseBeforeRepeatMinutes * 60 * 1000;
const endPlay = async (n = plays.length - 1, r: 'completed' | 'stopped' | 'silent' = 'completed') => { await act(async () => { plays[n].resolve(r); await Promise.resolve(); }); };

describe('IbListening — guard and picker', () => {
  it('sends a non-IB learner or a missing profile back to the hub', () => {
    resetStore({ examProgramme: 'igcse0520', ibdpProfile: profile() });
    view();
    expect(screen.getByTestId('ib-hub-stub')).toBeTruthy();
    cleanup();
    resetStore({ examProgramme: 'ibdp', ibdpProfile: null });
    view();
    expect(screen.getByTestId('ib-hub-stub')).toBeTruthy();
  });

  it('shows the level\'s sets with their themes, Exam timing chosen by default, and the exam facts from ASSESSMENT', () => {
    view();
    expect(screen.getByTestId('listening-set-l2-sl-9').textContent).toMatch(/Identités.*Expériences/s);
    expect(screen.getByTestId('listening-mode-exam').getAttribute('aria-checked')).toBe('true');
    const sec = ASSESSMENT.SL.paper2.sections[0];
    expect(text()).toContain(`${sec.durationMinutes} minutes in the exam`);
    expect(screen.getByTestId('listening-mode-exam').textContent).toContain(`${conduct.readingTimePerTextMinutes} minutes`);
    expect(screen.getByTestId('listening-mode-exam').textContent).toContain(`${conduct.pauseBeforeRepeatMinutes}-minute pause`);
    expect(screen.getByTestId('listening-disclaimer').textContent).toBe('Not affiliated with or endorsed by the International Baccalaureate.');
    expect(text()).not.toMatch(/official/i);
  });

  it('HL uses its own section length', () => {
    resetStore({ examProgramme: 'ibdp', ibdpProfile: profile('HL') });
    view();
    expect(text()).toContain(`${ASSESSMENT.HL.paper2.sections[0].durationMinutes} minutes in the exam`);
  });
});

describe('IbListening — Exam timing', () => {
  it('runs reading, play 1, a pause, play 2 and the next text, from the conduct numbers', async () => {
    view();
    fireEvent.click(screen.getByTestId('listening-start'));
    expect(screen.getByTestId('exam-reading').textContent).toContain('Text 1 of 3');
    expect(screen.getByTestId('exam-countdown').textContent).toBe('4:00');
    expect(plays).toHaveLength(0);
    expect(screen.queryByTestId('practice-play-0')).toBeNull(); // no replay or pause controls in the exam

    await advance(READ - 1000);
    expect(plays).toHaveLength(0);
    await advance(1500);
    expect(plays).toHaveLength(1);
    expect(plays[0].text).toBe('l2-sl-9-a');
    expect(screen.getByTestId('exam-listening').textContent).toContain('Play 1 of 2');

    await endPlay();
    expect(screen.getByTestId('exam-pause').textContent).toContain('plays again');
    expect(screen.getByTestId('exam-countdown').textContent).toBe('2:00');
    await advance(PAUSE + 500);
    expect(plays).toHaveLength(2);
    expect(plays[1].text).toBe('l2-sl-9-a');
    expect(screen.getByTestId('exam-listening').textContent).toContain('Play 2 of 2');

    await endPlay();
    expect(screen.getByTestId('exam-reading').textContent).toContain('Text 2 of 3');
  });

  it('"Start now" skips the rest of the reading time', async () => {
    view();
    fireEvent.click(screen.getByTestId('listening-start'));
    fireEvent.click(screen.getByTestId('exam-start-now'));
    await flush();
    expect(plays).toHaveLength(1);
  });

  it('keeps answers open throughout, caps choose-n-true at its marks, and checks after the third text', async () => {
    view();
    fireEvent.click(screen.getByTestId('listening-start'));
    fireEvent.change(screen.getByTestId('answer-l2-sl-9-a-q01'), { target: { value: 'le train' } });
    fireEvent.click(screen.getByTestId('option-l2-sl-9-a-q02-s2'));
    fireEvent.click(screen.getByTestId('option-l2-sl-9-a-q03-1'));
    for (const i of [0, 1, 2]) fireEvent.click(screen.getByTestId(`option-l2-sl-9-a-q04-${i}`));
    expect(screen.getByTestId('picked-l2-sl-9-a-q04').textContent).toContain('2 of 2 chosen');
    expect(screen.getByTestId('option-l2-sl-9-a-q04-2').getAttribute('aria-checked')).toBe('false');
    fireEvent.change(screen.getByTestId('answer-l2-sl-9-a-q05'), { target: { value: 'train' } });
    // one choice per option item
    fireEvent.click(screen.getByTestId('option-l2-sl-9-a-q03-2'));
    expect(screen.getByTestId('option-l2-sl-9-a-q03-1').getAttribute('aria-checked')).toBe('false');
    fireEvent.click(screen.getByTestId('option-l2-sl-9-a-q03-1'));

    // all three texts played twice
    for (let t = 0; t < 3; t++) {
      fireEvent.click(screen.getByTestId('exam-start-now'));
      await flush();
      await endPlay();
      await advance(PAUSE + 500);
      await endPlay();
    }
    expect(screen.getByTestId('exam-done')).toBeTruthy();
    fireEvent.click(screen.getByTestId('listening-check'));

    expect(screen.getByTestId('listening-total').textContent).toBe("4 of 18 on this app's answer key");
    expect(screen.getByTestId('result-l2-sl-9-a-q01').getAttribute('data-verdict')).toBe('right');
    expect(screen.getByTestId('result-answer-l2-sl-9-a-q03').textContent).toBe('B. huit heures.');
    expect(screen.getByTestId('result-model-l2-sl-9-a-q01').textContent).toBe('le train');
    expect(screen.getByTestId('result-reason-l2-sl-9-a-q01').textContent).toMatch(/matches the answer key/);
    expect(screen.getByTestId('result-reason-l2-sl-9-b-q01').textContent).toMatch(/No answer was given/);
    expect(screen.getByTestId('transcript-line-l2-sl-9-a-0').getAttribute('data-highlight')).toBe('true');
    expect(screen.getByTestId('accents-l2-sl-9-a').textContent).toMatch(/Québec.*Belgique/);
    const honesty = screen.getByTestId('listening-honesty').textContent!;
    expect(honesty).toMatch(/IB's published marking rules for listening/);
    expect(honesty).toMatch(/human examiner may judge an unusual answer differently/);
    expect(screen.getByTestId('listening-disclaimer').textContent).toBe('Not affiliated with or endorsed by the International Baccalaureate.');
    expect(screen.getByTestId('listening-not-saved')).toBeTruthy();
    expect(text()).not.toMatch(/your grade|grade [1-7]|predict|\bband\b|official/i);
    expect(stop).toHaveBeenCalled();
  });

  it('asks before checking while recordings remain, and checking stops the audio', async () => {
    view();
    fireEvent.click(screen.getByTestId('listening-start'));
    fireEvent.click(screen.getByTestId('listening-check'));
    expect(screen.getByText('Check now?')).toBeTruthy();
    fireEvent.click(screen.getByTestId('listening-keep-going'));
    expect(screen.queryByTestId('listening-results')).toBeNull();
    fireEvent.click(screen.getByTestId('listening-check'));
    fireEvent.click(screen.getByTestId('listening-check-now'));
    expect(screen.getByTestId('listening-results')).toBeTruthy();
  });

  it('says once that the regional voices are missing', async () => {
    view();
    fireEvent.click(screen.getByTestId('listening-start'));
    fireEvent.click(screen.getByTestId('exam-start-now'));
    await flush();
    expect(screen.queryByTestId('listening-fallback-note')).toBeNull();
    act(() => { plays[0].opts.onFallback?.(); });
    expect(screen.getByTestId('listening-fallback-note').textContent).toBe(REGIONAL_VOICES_MISSING_NOTE);
    expect(screen.getAllByTestId('listening-fallback-note')).toHaveLength(1);
  });
});

describe('IbListening — a play that cannot finish', () => {
  const begin = async () => {
    view();
    fireEvent.click(screen.getByTestId('listening-start'));
    fireEvent.click(screen.getByTestId('exam-start-now'));
    await flush();
  };

  it('no French voice: says so plainly and holds the sitting until Continue (no pause, no next text)', async () => {
    await begin();
    act(() => { plays[0].opts.onSilent?.(); });
    await endPlay(0, 'silent');
    expect(screen.getByTestId('listening-silent-note').textContent).toBe(NO_FRENCH_VOICE_NOTE);
    expect(screen.queryByTestId('listening-fallback-note')).toBeNull();
    expect(screen.getByTestId('exam-held')).toBeTruthy();
    await advance(PAUSE * 3);
    expect(screen.queryByTestId('exam-pause')).toBeNull();
    expect(plays).toHaveLength(1);
    fireEvent.click(screen.getByTestId('exam-continue'));
    expect(screen.getByTestId('exam-pause')).toBeTruthy();
  });

  it('audio stopped from outside: offers Continue so the sitting cannot get stuck', async () => {
    await begin();
    await endPlay(0, 'stopped');
    expect(screen.getByTestId('exam-held').textContent).toMatch(/audio was stopped/);
    fireEvent.click(screen.getByTestId('exam-continue'));
    expect(screen.getByTestId('exam-pause')).toBeTruthy();
  });

  it('the ticking clock is not inside a live region; only the phase is announced', () => {
    view();
    fireEvent.click(screen.getByTestId('listening-start'));
    const clockEl = screen.getByTestId('exam-countdown');
    expect(clockEl.getAttribute('aria-live')).toBe('off');
    expect(clockEl.closest('[role="status"]')).toBeNull();
    expect(screen.getByTestId('exam-reading').querySelector('[role="status"]')!.textContent).toBe('Text 1 of 3: read the questions.');
  });

  it('who-says-what uses French labels: the speakers and « les deux »', () => {
    view();
    fireEvent.click(screen.getByTestId('listening-start'));
    expect(screen.getByTestId('option-l2-sl-9-a-q02-both').textContent).toBe('les deux');
    expect(screen.getByTestId('option-l2-sl-9-a-q02-s1').textContent).toBe('Personne 1');
  });
});

describe('IbListening — Practice', () => {
  it('plays a text on demand, with no countdown', async () => {
    view();
    fireEvent.click(screen.getByTestId('listening-mode-practice'));
    fireEvent.click(screen.getByTestId('listening-start'));
    expect(screen.queryByTestId('exam-reading')).toBeNull();
    fireEvent.click(screen.getByTestId('practice-play-1'));
    expect(plays.map((p) => p.text)).toEqual(['l2-sl-9-b']);
    await advance(READ * 3);
    expect(plays).toHaveLength(1);
  });
});

describe('IbListening — leaving', () => {
  it('asks before leaving a sitting, says nothing is saved, stops the audio and goes to the hub', () => {
    view();
    fireEvent.click(screen.getByTestId('listening-start'));
    expect((globalThis as { __back?: { active: boolean } }).__back?.active).toBe(true);
    fireEvent.click(screen.getByText('Back'));
    expect(screen.getByText('Leave this sitting?')).toBeTruthy();
    expect(text()).toContain('Nothing from this sitting is saved');
    fireEvent.click(screen.getByTestId('listening-stay'));
    expect(screen.queryByTestId('ib-hub-stub')).toBeNull();
    fireEvent.click(screen.getByText('Back'));
    fireEvent.click(screen.getByTestId('listening-leave'));
    expect(screen.getByTestId('ib-hub-stub')).toBeTruthy();
    expect(stop).toHaveBeenCalled();
  });

  it('goes straight back from the picker', () => {
    view();
    fireEvent.click(screen.getByText('Back'));
    expect(screen.getByTestId('ib-hub-stub')).toBeTruthy();
  });
});
