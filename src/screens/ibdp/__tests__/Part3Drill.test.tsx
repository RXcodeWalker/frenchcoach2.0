// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../../../context/AppContext', async () => ({ useApp: (await import('../../../features/ibdp/__tests__/testStore')).useStoreApp }));
vi.mock('../../../context/AuthContext', () => ({ useAuth: () => ({ consentStatus: 'unknown' }) }));
vi.mock('../../../components/TopContextBar', () => ({ TopContextBar: ({ title, onBack }: { title: string; onBack?: () => void }) => <header>{title}<button onClick={onBack}>Back</button></header> }));
vi.mock('../../../lib/useSpaceToRecord', () => ({ useSpaceToRecord: () => {} }));
vi.mock('../../../lib/useBackHandler', () => ({ useBackHandler: () => {} }));
vi.mock('../../../components/layout/shellChrome', () => ({ useHideDock: () => {} }));
vi.mock('../../../features/recording/LevelBars', () => ({ LevelBars: () => null }));
vi.mock('../../../features/recording/useRecording', () => ({
  useRecording: () => ({ isRecording: false, micLevel: {}, start: vi.fn(), stop: vi.fn(async () => ''), audioBlobPromise: vi.fn(async () => null), sttSupported: true, sttError: null }),
}));
vi.mock('../../../services/tts/ttsService', () => ({
  TTS: { ensureVoiceReady: async () => {}, hasFrenchVoice: () => false, speak: async () => {}, stop: () => {} },
}));
const turn = vi.fn();
const feedback = vi.fn();
vi.mock('../../../features/ibdp/ibdpApi', async () => {
  const actual = await vi.importActual<typeof import('../../../features/ibdp/ibdpApi')>('../../../features/ibdp/ibdpApi');
  return { ...actual, ibdpOralTurn: (r: unknown) => turn(r), ibdpOralFeedback: (r: unknown) => feedback(r) };
});

import { Part3Drill } from '../Part3Drill';
import { bandByKey } from '../../../domain/ibdp';
import { loadReducer, resetStore } from '../../../features/ibdp/__tests__/testStore';

const profile = (series: 'may' | 'november', year: number, level: 'SL' | 'HL' = 'SL') => ({ level, session: { series, year } });
const view = () => render(
  <MemoryRouter initialEntries={['/ib/part3']}>
    <Routes>
      <Route path="/ib/part3" element={<Part3Drill />} />
      <Route path="/ib" element={<div data-testid="ib-hub-stub" />} />
    </Routes>
  </MemoryRouter>,
);

beforeAll(loadReducer);
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 3));
  Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: vi.fn() }, configurable: true });
  turn.mockReset();
  feedback.mockReset();
  resetStore({ examProgramme: 'ibdp', ibdpProfile: profile('may', 2028) });
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

async function toCandidateTurn() {
  view();
  fireEvent.click(screen.getByTestId('part3-start'));
  await waitFor(() => expect(screen.getByTestId('part3-candidate')).toBeTruthy());
}

describe('Part3Drill guard', () => {
  it('sends a learner with no profile back to /ib', () => {
    resetStore({ examProgramme: 'ibdp', ibdpProfile: null });
    view();
    expect(screen.getByTestId('ib-hub-stub')).toBeTruthy();
  });
  it('sends a not-covered session (May 2029) back to /ib', () => {
    resetStore({ examProgramme: 'ibdp', ibdpProfile: profile('may', 2029) });
    view();
    expect(screen.getByTestId('ib-hub-stub')).toBeTruthy();
  });
  it('sends a passed session back to /ib', () => {
    resetStore({ examProgramme: 'ibdp', ibdpProfile: profile('may', 2026) });
    view();
    expect(screen.getByTestId('ib-hub-stub')).toBeTruthy();
  });
});

describe('Part3Drill setup', () => {
  it('offers the five themes in French and English plus a surprise, and a brief', () => {
    view();
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(6);
    expect(screen.getByTestId('part3-setup').textContent).toMatch(/examiner will not correct you/i);
  });
});

describe('Part3Drill run', () => {
  it('opens with the signal line and a bank question, then takes a typed answer through one turn', async () => {
    turn.mockResolvedValue({ reply: 'Et pourquoi cela est-il important pour toi ?', move: 'follow_up', theme_id: 'identities', source: 'groq' });
    await toCandidateTurn();
    expect(screen.getByTestId('part3-examiner-line').textContent).toMatch(/^Passons maintenant à la discussion générale\. /);
    fireEvent.click(screen.getByTestId('part3-type-toggle'));
    fireEvent.change(screen.getByTestId('part3-typed'), { target: { value: 'Je pense que mes amis sont importants.' } });
    fireEvent.click(screen.getByTestId('part3-send'));
    await waitFor(() => expect(turn).toHaveBeenCalledTimes(1));
    const req = turn.mock.calls[0][0];
    expect(req).toMatchObject({ level: 'SL', part: 'part3', candidate_transcript: 'Je pense que mes amis sont importants.', wrap_up: false });
    await waitFor(() => expect(screen.getByTestId('part3-examiner-line').textContent).toBe('Et pourquoi cela est-il important pour toi ?'));
    expect(screen.getByTestId('part3-transcript').textContent).toContain('Je pense que mes amis sont importants.');
    // Never any correction during the drill.
    expect(screen.getByTestId('part3-running').textContent).not.toMatch(/correction|should have said/i);
  });

  it('shows an honest error with Try again when the examiner cannot be reached', async () => {
    const { IbdpApiError } = await import('../../../features/ibdp/ibdpApi');
    turn.mockRejectedValueOnce(new IbdpApiError('unavailable', 'The AI examiner could not be reached.'));
    turn.mockResolvedValue({ reply: 'Continue.', move: 'follow_up', theme_id: 'identities', source: 'groq' });
    await toCandidateTurn();
    fireEvent.click(screen.getByTestId('part3-type-toggle'));
    fireEvent.change(screen.getByTestId('part3-typed'), { target: { value: 'Oui.' } });
    fireEvent.click(screen.getByTestId('part3-send'));
    await waitFor(() => expect(screen.getByTestId('part3-error')).toBeTruthy());
    fireEvent.click(screen.getByText('Try again'));
    await waitFor(() => expect(turn).toHaveBeenCalledTimes(2));
    expect(turn.mock.calls[1][0].turn_id).toBe(turn.mock.calls[0][0].turn_id);
  });
});

describe('Part3Drill without a microphone', () => {
  it('shows the typed answer box straight away and no Record button', async () => {
    Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true });
    await toCandidateTurn();
    expect(screen.getByTestId('part3-typed')).toBeTruthy();
    expect(screen.queryByTestId('part3-record')).toBeNull();
  });
});

describe('Part3Drill limits and leaving', () => {
  const say = async (text: string) => {
    fireEvent.change(screen.getByTestId('part3-typed'), { target: { value: text } });
    fireEvent.click(screen.getByTestId('part3-send'));
  };

  it('a guest limit offers feedback on what was said (after two answers), sign-in, and no Try again', async () => {
    const { IbdpApiError } = await import('../../../features/ibdp/ibdpApi');
    turn.mockResolvedValueOnce({ reply: 'Pourquoi ?', move: 'follow_up', theme_id: 'identities', source: 'groq' });
    turn.mockRejectedValueOnce(new IbdpApiError('guest_limit', 'Sign in to keep going.'));
    feedback.mockResolvedValue({ edition: 'LB2020', scope_note: 'Part 3 only.', criteria: [], coaching: 'ok', marks: null, model_used: 'groq' });
    await toCandidateTurn();
    fireEvent.click(screen.getByTestId('part3-type-toggle'));
    await say('Première réponse.');
    await waitFor(() => expect(screen.getByTestId('part3-examiner-line').textContent).toBe('Pourquoi ?'));
    await waitFor(() => expect(screen.getByTestId('part3-typed')).toBeTruthy());
    await say('Deuxième réponse.');
    await waitFor(() => expect(screen.getByTestId('part3-error')).toBeTruthy());
    expect(screen.queryByText('Try again')).toBeNull();
    fireEvent.click(screen.getByTestId('part3-feedback-so-far'));
    await waitFor(() => expect(screen.getByTestId('part3-feedback')).toBeTruthy());
    expect(feedback.mock.calls[0][0].transcript.filter((l: { speaker: string }) => l.speaker === 'candidate')).toHaveLength(2);
  });

  it('Back (top bar) during a discussion asks first; Keep going stays, Leave goes to /ib', async () => {
    await toCandidateTurn();
    fireEvent.click(screen.getByRole('button', { name: /back/i }));
    expect(await screen.findByText('Leave this discussion?')).toBeTruthy();
    fireEvent.click(screen.getByText('Keep going'));
    expect(screen.getByTestId('part3-running')).toBeTruthy();
  });
});

describe('Part3Drill feedback', () => {
  const NUMBERS = /\d+\s*[–-]\s*\d+|\/\s?12|\/\s?6\b/;
  const key = 'oral.SL.A.2';

  async function finish(response: unknown) {
    feedback.mockResolvedValue(response);
    view();
    fireEvent.click(screen.getByTestId('part3-start'));
    fireEvent.click(screen.getByTestId('part3-end'));
    await waitFor(() => expect(screen.getByTestId('part3-feedback')).toBeTruthy());
    expect(feedback.mock.calls[0][0]).toMatchObject({ edition: 'LB2020', part: 'part3' });
  }

  it('with marks: shows N / max per criterion, the total and the uncalibrated line, no grade', async () => {
    await finish({
      edition: 'LB2020',
      scope_note: 'Part 3 only.',
      criteria: [
        { criterion: 'A', status: 'banded', band_key: key, evidence: [], next_step: '' },
        { criterion: 'B2', status: 'insufficient_evidence', band_key: null, evidence: [], next_step: '' },
        { criterion: 'C', status: 'banded', band_key: 'oral.SL.C.1', evidence: [], next_step: '' },
      ],
      coaching: 'Keep going.',
      marks: { A: { mark: 7, max: 12 }, B2: { mark: 3, max: 10 }, C: { mark: 5, max: 10 } },
      marks_calibrated: false,
      model_used: 'groq',
    });
    expect(screen.getByTestId('mark-A').textContent).toBe('7 / 12');
    expect(screen.getByTestId('marks-total').textContent).toBe('Total: 15 / 32');
    expect(screen.getByTestId('marks-note').textContent).toMatch(/^Practice estimate — not yet checked against IB-marked work, so it may be off by a band or more\./);
    expect(screen.getByTestId('part3-feedback').textContent).not.toMatch(/\bgrade\b|predicted|your (mark|score)/i);
  });

  it('renders the descriptor text verbatim, the scope note and the footer, with no mark numbers', async () => {
    await finish({
      edition: 'LB2020',
      scope_note: 'Part 3 only: the real oral is judged over all three parts.',
      criteria: [
        { criterion: 'A', status: 'banded', band_key: key, evidence: [{ quote: 'Je pense que oui.', why: 'A clear opinion.' }], next_step: 'Add a reason.' },
        { criterion: 'B2', status: 'insufficient_evidence', band_key: null, evidence: [], next_step: '' },
        { criterion: 'C', status: 'banded', band_key: 'oral.SL.C.1', evidence: [], next_step: 'Ask for clarification.' },
      ],
      coaching: 'Keep going.',
      marks: { A: 7, total: 20 },
      model_used: 'groq',
    });
    const hit = bandByKey(key)!;
    const text = screen.getByTestId('descriptor-A').textContent ?? '';
    for (const line of hit.band.descriptor) expect(text).toContain(line);
    expect(screen.getByTestId('part3-feedback').textContent).toContain('Your discussion best matched this description:');
    expect(screen.getByTestId('part3-scope-note').textContent).toContain('Part 3 only');
    expect(screen.getByTestId('part3-footer').textContent).toBe('Practice feedback, not an IB mark. Not affiliated with or endorsed by the International Baccalaureate.');
    expect(screen.getByTestId('part3-coaching').textContent).toContain('Keep going.');
    const all = screen.getByTestId('part3-feedback').textContent ?? '';
    expect(all).not.toMatch(NUMBERS);
    expect(all).not.toMatch(/grade|\bmarks?\b.*\d/i);
    expect(all).not.toContain('"total"');
  });

  it('adds the pronunciation note under criterion A and rejects a band_key from another level or criterion', async () => {
    await finish({
      edition: 'LB2020',
      scope_note: 'Part 3 only.',
      criteria: [
        { criterion: 'A', status: 'banded', band_key: key, evidence: [], next_step: '' },
        { criterion: 'B2', status: 'banded', band_key: 'oral.HL.B2.2', evidence: [], next_step: '' },
        { criterion: 'C', status: 'banded', band_key: 'oral.SL.A.2', evidence: [], next_step: '' },
      ],
      coaching: '',
      marks: null,
      model_used: 'groq',
    });
    expect(screen.getByTestId('pronunciation-note').textContent).toBe('Pronunciation and intonation are part of this description but can’t be judged from a transcript.');
    expect(screen.getByTestId('insufficient-B2')).toBeTruthy();
    expect(screen.getByTestId('insufficient-C')).toBeTruthy();
    expect(screen.queryByTestId('descriptor-B2')).toBeNull();
  });

  it('says there is not enough French to judge an insufficient_evidence criterion', async () => {
    await finish({
      edition: 'LB2020',
      scope_note: 'Part 3 only.',
      criteria: ['A', 'B2', 'C'].map((c) => ({ criterion: c, status: 'insufficient_evidence', band_key: null, evidence: [], next_step: '' })),
      coaching: 'Say a little more next time.',
      marks: null,
      model_used: 'none',
    });
    expect(screen.getByTestId('insufficient-B2').textContent).toBe('Not enough of your French to judge this criterion this time.');
    expect(screen.queryByTestId('descriptor-A')).toBeNull();
  });
});

describe('Part3Drill hold limit', () => {
  it('holds the 6:00 end while an answer is being typed, and past 7:00 sends what there is and ends', async () => {
    feedback.mockResolvedValue({ edition: 'LB2020', scope_note: 'Part 3 only.', criteria: [], coaching: 'ok', marks: null, model_used: 'groq' });
    vi.useRealTimers();
    vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
    vi.setSystemTime(new Date(2026, 11, 3));
    await toCandidateTurn();
    fireEvent.click(screen.getByTestId('part3-type-toggle'));
    fireEvent.change(screen.getByTestId('part3-typed'), { target: { value: 'Une réponse très longue.' } });
    await act(async () => { vi.advanceTimersByTime(1000); });
    await act(async () => { vi.advanceTimersByTime(359_000); });
    expect(feedback).not.toHaveBeenCalled();
    expect(screen.getByTestId('part3-candidate')).toBeTruthy();
    await act(async () => { vi.advanceTimersByTime(60_000); });
    await waitFor(() => expect(feedback).toHaveBeenCalledTimes(1));
    expect(feedback.mock.calls[0][0].transcript.some((l: { text: string }) => l.text === 'Une réponse très longue.')).toBe(true);
  });
});
