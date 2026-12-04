// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../../../context/AppContext', async () => ({ useApp: (await import('../../../features/ibdp/__tests__/testStore')).useStoreApp }));
vi.mock('../../../context/AuthContext', () => ({ useAuth: () => ({ consentStatus: 'unknown' }) }));
vi.mock('../../../components/TopContextBar', () => ({ TopContextBar: ({ title, onBack }: { title: string; onBack?: () => void }) => <header>{title}<button onClick={onBack}>Back</button></header> }));
vi.mock('../../../lib/useSpaceToRecord', () => ({ useSpaceToRecord: () => {} }));
vi.mock('../../../lib/useBackHandler', () => ({ useBackHandler: () => {} }));
vi.mock('../../../components/layout/shellChrome', () => ({ useHideDock: () => {} }));
vi.mock('../../../features/recording/LevelBars', () => ({ LevelBars: () => null }));
const rec = vi.hoisted(() => ({ isRecording: false, live: '', blob: null as Blob | null }));
vi.mock('../../../features/recording/useRecording', () => ({
  useRecording: () => ({
    isRecording: rec.isRecording,
    micLevel: {},
    start: vi.fn(),
    stop: vi.fn(async () => { rec.isRecording = false; return rec.live; }),
    audioBlobPromise: vi.fn(async () => rec.blob),
    sttSupported: true,
    sttError: null,
  }),
}));
const transcribe = vi.fn();
vi.mock('../../../services/tts/ttsService', () => ({
  TTS: { ensureVoiceReady: async () => {}, hasFrenchVoice: () => false, speak: async () => {}, stop: () => {} },
}));
const turn = vi.fn();
const feedback = vi.fn();
vi.mock('../../../features/ibdp/ibdpApi', async () => {
  const actual = await vi.importActual<typeof import('../../../features/ibdp/ibdpApi')>('../../../features/ibdp/ibdpApi');
  return { ...actual, ibdpOralTurn: (r: unknown) => turn(r), ibdpOralFeedback: (r: unknown) => feedback(r), ibdpTranscribe: (b: Blob) => transcribe(b) };
});

import { IbOralSim } from '../IbOralSim';
import { bandKey } from '../../../domain/ibdp';
import { VISUAL_STIMULI, LICENCE_LABEL } from '../../../data/ibdp/stimuli';
import { loadReducer, resetStore } from '../../../features/ibdp/__tests__/testStore';

const profile = (series: 'may' | 'november', year: number, level: 'SL' | 'HL' = 'SL') => ({ level, session: { series, year } });
const view = () => render(
  <MemoryRouter initialEntries={['/ib/oral']}>
    <Routes>
      <Route path="/ib/oral" element={<IbOralSim />} />
      <Route path="/ib/part3" element={<div data-testid="part3-stub" />} />
      <Route path="/ib" element={<div data-testid="ib-hub-stub" />} />
    </Routes>
  </MemoryRouter>,
);

beforeAll(loadReducer);
beforeEach(() => {
  // Timers: only the clock and the interval are faked, so waitFor (setTimeout) keeps working.
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(new Date(2026, 11, 3));
  Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: vi.fn() }, configurable: true });
  turn.mockReset();
  transcribe.mockReset();
  Object.assign(rec, { isRecording: false, live: '', blob: null });
  feedback.mockReset();
  resetStore({ examProgramme: 'ibdp', ibdpProfile: profile('may', 2028) });
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

const advance = (ms: number) => act(async () => { vi.advanceTimersByTime(ms); });
const reply = { reply: 'Pourquoi cette photo te fait-elle penser à cela ?', move: 'follow_up', theme_id: 'identities', source: 'groq' };

const chooseId = () => screen.getAllByTestId(/^oral-choose-/)[0].getAttribute('data-testid')!.replace('oral-choose-', '');
async function toPresentation() {
  view();
  fireEvent.click(screen.getByTestId('oral-begin'));
  const id = chooseId();
  fireEvent.click(screen.getByTestId(`oral-choose-${id}`));
  fireEvent.click(screen.getByTestId('oral-start-early'));
  await waitFor(() => expect(screen.getByTestId('oral-presenting')).toBeTruthy());
  return VISUAL_STIMULI.find((s) => s.id === id)!;
}
const typeAndSend = (text: string, testId = 'oral') => {
  if (!screen.queryByTestId(`${testId}-typed`)) fireEvent.click(screen.getByTestId('oral-type-toggle'));
  fireEvent.change(screen.getByTestId(`${testId}-typed`), { target: { value: text } });
};

describe('guard', () => {
  it('sends no profile, a not-covered session and a passed session back to /ib', () => {
    for (const p of [null, profile('may', 2029), profile('may', 2026)]) {
      resetStore({ examProgramme: 'ibdp', ibdpProfile: p });
      view();
      expect(screen.getByTestId('ib-hub-stub')).toBeTruthy();
      cleanup();
    }
  });
  it('tells an HL learner plainly that there is no HL simulator yet, with a link to the Part 3 drill', () => {
    resetStore({ examProgramme: 'ibdp', ibdpProfile: profile('may', 2028, 'HL') });
    view();
    expect(screen.getByTestId('ib-oral-hl').textContent).toMatch(/There is no HL simulator yet/);
    expect(screen.getByTestId('ib-oral-hl').textContent).not.toMatch(/comes later|not ready yet|coming/i);
    expect(screen.getByTestId('ib-oral-hl-part3').getAttribute('href')).toBe('/ib/part3');
    expect(screen.queryByTestId('oral-begin')).toBeNull();
  });
});

describe('setup copy', () => {
  it('is honest: not affiliated, never "official", no grade or prediction promised', () => {
    view();
    const text = screen.getByTestId('oral-setup').textContent ?? '';
    expect(text).toMatch(/not the real oral/i);
    expect(text).toMatch(/not affiliated with or endorsed by the International Baccalaureate/i);
    expect(text).not.toMatch(/official/i);
    expect(text).toMatch(/never a mark or a predicted grade/i);
  });
});

describe('preparation', () => {
  it('shows two images from different themes, each labelled in French, with alt text and a full attribution', () => {
    for (let i = 0; i < 15; i++) {
      view();
      fireEvent.click(screen.getByTestId('oral-begin'));
      const ids = screen.getAllByTestId(/^oral-choose-/).map((b) => b.getAttribute('data-testid')!.replace('oral-choose-', ''));
      expect(ids).toHaveLength(2);
      const [a, b] = ids.map((id) => VISUAL_STIMULI.find((s) => s.id === id)!);
      expect(a.themeId).not.toBe(b.themeId);
      for (const s of [a, b]) {
        const fig = screen.getByTestId(`stimulus-${s.id}`);
        expect(within(fig).getByRole('img').getAttribute('alt')).toBe(s.appAlt);
        expect(screen.getByTestId(`theme-label-${s.id}`).textContent).toMatch(/\S/);
        expect(screen.getByTestId(`theme-label-${s.id}`).getAttribute('lang')).toBe('fr');
        const att = screen.getByTestId(`attribution-${s.id}`);
        expect(att.textContent).toContain(s.title);
        expect(att.textContent).toContain(s.author);
        expect(att.textContent).toContain(`Modified: ${s.modified.toLowerCase()}`);
        const licence = within(att).getByRole('link', { name: LICENCE_LABEL[s.licence] });
        expect(licence.getAttribute('href')).toBe(s.licenceUrl);
        expect(within(att).getByRole('link', { name: /Wikimedia Commons/ }).getAttribute('href')).toBe(s.sourceUrl);
      }
      cleanup();
    }
  });

  it('counts down from 15:00, cannot start early before choosing, and caps the notes at 10 lines', async () => {
    view();
    fireEvent.click(screen.getByTestId('oral-begin'));
    expect(screen.getByTestId('oral-prep-timer').textContent).toContain('15:00');
    expect((screen.getByTestId('oral-start-early') as HTMLButtonElement).disabled).toBe(true);
    await advance(61_000);
    expect(screen.getByTestId('oral-prep-timer').textContent).toContain('13:59');
    fireEvent.change(screen.getByTestId('oral-notes'), { target: { value: Array.from({ length: 14 }, (_, i) => `idée ${i + 1}`).join('\n') } });
    expect((screen.getByTestId('oral-notes') as HTMLTextAreaElement).value.split('\n')).toHaveLength(10);
    expect(screen.getByTestId('oral-notes-count').textContent).toContain('10 / 10');
  });

  it('starts the presentation by itself when the 15 minutes run out, on the first image if none was chosen', async () => {
    view();
    fireEvent.click(screen.getByTestId('oral-begin'));
    await advance(900_000);
    await waitFor(() => expect(screen.getByTestId('oral-presenting')).toBeTruthy());
  });
});

describe('the run', () => {
  it('Part 1 notes are visible for reference; sending the presentation goes to Part 2 with the right request body', async () => {
    turn.mockResolvedValue(reply);
    view();
    fireEvent.click(screen.getByTestId('oral-begin'));
    fireEvent.change(screen.getByTestId('oral-notes'), { target: { value: 'ma première idée' } });
    const id = chooseId();
    const st = VISUAL_STIMULI.find((s) => s.id === id)!;
    fireEvent.click(screen.getByTestId(`oral-choose-${id}`));
    fireEvent.click(screen.getByTestId('oral-start-early'));
    await waitFor(() => expect(screen.getByTestId('oral-presenting')).toBeTruthy());
    expect(screen.getByTestId('oral-notes-ref').textContent).toContain('ma première idée');
    expect(screen.getByTestId('oral-timer').textContent).toContain('aim for 3:00');
    // the stimulus and its attribution stay on screen
    expect(screen.getByTestId(`attribution-${id}`)).toBeTruthy();

    typeAndSend('Sur cette photo, on voit des gens dans la rue.');
    fireEvent.click(screen.getByTestId('oral-send'));
    await waitFor(() => expect(turn).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId('oral-notes-ref')).toBeNull();
    expect(turn.mock.calls[0][0]).toMatchObject({
      level: 'SL', part: 'part2', theme_id: st.themeId, opening_question: '', history: [], candidate_transcript: '',
      themes_covered: [st.themeId], wrap_up: false,
      stimulus: { theme_id: st.themeId, description: st.appAlt, place: st.appPlace },
      presentation: 'Sur cette photo, on voit des gens dans la rue.',
    });
    // never any note text in a request
    expect(JSON.stringify(turn.mock.calls[0][0])).not.toContain('ma première idée');
    await waitFor(() => expect(screen.getByTestId('oral-examiner-line').textContent).toBe(reply.reply));
  });

  it('at 4:00 the presentation is cut and what was typed goes on', async () => {
    turn.mockResolvedValue(reply);
    await toPresentation();
    typeAndSend('Une présentation presque finie.');
    await advance(240_000);
    await waitFor(() => expect(turn).toHaveBeenCalledTimes(1));
    expect(turn.mock.calls[0][0].presentation).toBe('Une présentation presque finie.');
    expect(screen.getByTestId('oral-part').textContent).toMatch(/Part 2/);
  });

  it('Part 2 → Part 3 on a different theme, sending the stimulus, then one full feedback call; no mark is ever shown', async () => {
    turn.mockResolvedValue(reply);
    const st = await toPresentation();
    typeAndSend('Ma présentation sur cette photo avec un lien avec la culture francophone.');
    fireEvent.click(screen.getByTestId('oral-send'));
    await waitFor(() => expect(screen.getByTestId('oral-candidate')).toBeTruthy());
    // one answer in Part 2
    typeAndSend('Je pense que oui.');
    fireEvent.click(screen.getByTestId('oral-send'));
    await waitFor(() => expect(turn).toHaveBeenCalledTimes(2));
    expect(turn.mock.calls[1][0]).toMatchObject({ part: 'part2', candidate_transcript: 'Je pense que oui.' });
    expect(turn.mock.calls[1][0].history).toHaveLength(1);
    await waitFor(() => expect(screen.getByTestId('oral-candidate')).toBeTruthy());

    // 5:00: Part 2 ends, Part 3 opens locally on another theme
    await advance(300_000);
    await waitFor(() => expect(screen.getByTestId('oral-part').textContent).toMatch(/Part 3/));
    expect(screen.getByTestId('oral-examiner-line').textContent).toMatch(/^Passons maintenant à la discussion générale\. /);
    await waitFor(() => expect(screen.getByTestId('oral-candidate')).toBeTruthy());
    typeAndSend('Je voudrais voyager en Afrique.');
    fireEvent.click(screen.getByTestId('oral-send'));
    await waitFor(() => expect(turn).toHaveBeenCalledTimes(3));
    const p3 = turn.mock.calls[2][0];
    expect(p3).toMatchObject({ part: 'part3', candidate_transcript: 'Je voudrais voyager en Afrique.', stimulus: { theme_id: st.themeId } });
    expect(p3.theme_id).not.toBe(st.themeId);
    expect(p3.themes_covered[0]).toBe(st.themeId);
    expect(p3.themes_covered).toContain(p3.theme_id);

    feedback.mockResolvedValue({
      edition: 'LB2020', scope_note: 'A practice SL individual oral, judged from transcripts.', coaching: 'Bien.', model_used: 'groq',
      marks: { A: 7, B1: 5, total: 20 }, cultural_link: { present: true, quote: 'un lien avec la culture francophone' },
      criteria: [
        { criterion: 'A', status: 'banded', band_key: bandKey('oral', 'SL', 'A', 2), evidence: [], next_step: '', part_scope: 'The whole oral (Parts 1–3).' },
        { criterion: 'B1', status: 'banded', band_key: bandKey('oral', 'SL', 'B1', 2), evidence: [], next_step: '', part_scope: 'Part 1: the presentation, against the stimulus.' },
        { criterion: 'B2', status: 'insufficient_evidence', band_key: null, evidence: [], next_step: '', part_scope: 'Parts 2 and 3: the conversation.' },
        { criterion: 'C', status: 'insufficient_evidence', band_key: null, evidence: [], next_step: '', part_scope: 'Parts 2 and 3: the conversation.' },
      ],
    });
    await advance(360_000);
    await waitFor(() => expect(feedback).toHaveBeenCalledTimes(1));
    const req = feedback.mock.calls[0][0];
    expect(req).toMatchObject({
      level: 'SL', part: 'full', edition: 'LB2020',
      presentation: 'Ma présentation sur cette photo avec un lien avec la culture francophone.',
      stimulus: { theme_id: st.themeId, description: st.appAlt, place: st.appPlace },
    });
    expect(req.durations).toEqual(expect.objectContaining({ presentation_sec: expect.any(Number), part2_sec: 300, part3_sec: 360 }));
    expect(req.transcript.every((l: { part?: string }) => l.part === 'part2' || l.part === 'part3')).toBe(true);
    expect(req.transcript.some((l: { part: string; speaker: string }) => l.part === 'part3' && l.speaker === 'candidate')).toBe(true);

    await waitFor(() => expect(screen.getByTestId('oral-feedback')).toBeTruthy());
    expect(screen.getByTestId('cultural-link-quote').textContent).toBe('un lien avec la culture francophone');
    const text = screen.getByTestId('oral-feedback').textContent ?? '';
    expect(text).not.toMatch(/marks?\b.*\d|\bgrade\b|\b20\b|\b7\b/i);
  });

  it('a failed examiner turn shows an error with a way back, and nothing is persisted', async () => {
    turn.mockRejectedValue(new Error('boom'));
    await toPresentation();
    typeAndSend('Une présentation.');
    fireEvent.click(screen.getByTestId('oral-send'));
    await waitFor(() => expect(screen.getByTestId('oral-error')).toBeTruthy());
    expect(localStorage.length).toBe(0);
  });

  it('at 4:00 with a recording in flight, the recording stops, is transcribed and submitted', async () => {
    turn.mockResolvedValue(reply);
    transcribe.mockResolvedValue('Voici ma présentation parlée.');
    await toPresentation();
    rec.isRecording = true;
    rec.blob = new Blob(['x']);
    await advance(1000);
    await advance(239_000);
    await waitFor(() => expect(turn).toHaveBeenCalledTimes(1));
    expect(transcribe).toHaveBeenCalledTimes(1);
    expect(turn.mock.calls[0][0].presentation).toBe('Voici ma présentation parlée.');
  });

  it('at 4:00 with a failing transcription nothing is lost: a note and a retry, then it goes on', async () => {
    turn.mockResolvedValue(reply);
    transcribe.mockRejectedValueOnce(new Error('whisper down'));
    await toPresentation();
    rec.isRecording = true;
    rec.blob = new Blob(['x']);
    await advance(1000);
    await advance(239_000);
    await waitFor(() => expect(screen.getByTestId('oral-retry-transcribe')).toBeTruthy());
    expect(screen.getByTestId('oral-presenting').textContent).toMatch(/couldn’t read your recording/);
    expect(turn).not.toHaveBeenCalled();
    transcribe.mockResolvedValueOnce('Je peux enfin parler.');
    fireEvent.click(screen.getByTestId('oral-retry-transcribe'));
    await waitFor(() => expect(turn).toHaveBeenCalledTimes(1));
    expect(turn.mock.calls[0][0].presentation).toBe('Je peux enfin parler.');
  });

  it('a failed transcription can be continued without, which submits an empty presentation', async () => {
    turn.mockResolvedValue(reply);
    transcribe.mockRejectedValue(new Error('whisper down'));
    await toPresentation();
    rec.isRecording = true;
    rec.blob = new Blob(['x']);
    await advance(1000);
    await advance(239_000);
    await waitFor(() => expect(screen.getByTestId('oral-continue-without')).toBeTruthy());
    fireEvent.click(screen.getByTestId('oral-continue-without'));
    await waitFor(() => expect(turn).toHaveBeenCalledTimes(1));
    expect(turn.mock.calls[0][0].presentation).toBe('');
  });

  async function toPart2Answer() {
    turn.mockResolvedValue(reply);
    await toPresentation();
    typeAndSend('Ma présentation.');
    fireEvent.click(screen.getByTestId('oral-send'));
    await waitFor(() => expect(screen.getByTestId('oral-candidate')).toBeTruthy());
  }

  it('Part 2’s forced end is held while the learner is answering, then released when the answer arrives', async () => {
    await toPart2Answer();
    rec.isRecording = true;
    await advance(1000);
    await advance(299_000);
    expect(screen.getByTestId('oral-part').textContent).toMatch(/Part 2/);
    expect(screen.getByTestId('oral-candidate')).toBeTruthy();
    // the learner finishes (stops speaking with nothing to send): the held end is released into Part 3
    rec.isRecording = false;
    await advance(1000);
    await waitFor(() => expect(screen.getByTestId('oral-part').textContent).toMatch(/Part 3/));
  });

  it('a hold that lasts past the upper bound plus 60 s is cut: the recorder stops and what was said is kept', async () => {
    await toPart2Answer();
    transcribe.mockResolvedValue('Une très longue réponse.');
    rec.isRecording = true;
    rec.blob = new Blob(['x']);
    await advance(1000);
    await advance(299_000);
    expect(screen.getByTestId('oral-part').textContent).toMatch(/Part 2/);
    await advance(60_000);
    await waitFor(() => expect(screen.getByTestId('oral-part').textContent).toMatch(/Part 3/));
    expect(transcribe).toHaveBeenCalledTimes(1);
  });
});
