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
  return { ...actual, ibdpOralTurn: (r: unknown) => turn(r), ibdpOralFeedback: (r: unknown) => feedback(r), ibdpTranscribe: vi.fn() };
});

import { IbOralSim } from '../IbOralSim';
import { bandKey } from '../../../domain/ibdp';
import { DEMO_EXTRACTS } from '../../../data/ibdp/demoExtracts';
import { loadReducer, resetStore } from '../../../features/ibdp/__tests__/testStore';
import { loadExtractLibrary, resetExtractStoreForTests } from '../../../features/ibdp/extractStore';
import type { IbdpExtractLibrary } from '../../../features/ibdp/extracts';

const hlProfile = { level: 'HL', session: { series: 'may', year: 2028 } };
const words = (n: number, tag = 'm') => Array.from({ length: n }, (_, i) => `${tag}${i % 10}`).join(' ');
const library = (): IbdpExtractLibrary => ({
  works: [{ id: 'w1', title: 'Livre Un', author: 'Autrice Une' }, { id: 'w2', title: 'Livre Deux', author: 'Auteur Deux' }],
  extracts: [
    { id: 'e1', workId: 'w1', label: 'début', text: words(200, 'a') },
    { id: 'e2', workId: 'w1', label: 'fin', text: words(220, 'b') },
    { id: 'e3', workId: 'w2', label: 'milieu', text: words(250, 'c') },
  ],
});
const seed = (lib: IbdpExtractLibrary | null) => { localStorage.clear(); resetExtractStoreForTests(); if (lib) localStorage.setItem('frenchCoach_ibdpExtracts', JSON.stringify(lib)); };
const view = () => render(
  <MemoryRouter initialEntries={['/ib/oral']}>
    <Routes>
      <Route path="/ib/oral" element={<IbOralSim />} />
      <Route path="/ib" element={<div data-testid="ib-hub-stub" />} />
    </Routes>
  </MemoryRouter>,
);

beforeAll(loadReducer);
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(new Date(2026, 11, 3));
  localStorage.clear();
  Object.defineProperty(navigator, 'mediaDevices', { value: { getUserMedia: vi.fn() }, configurable: true });
  turn.mockReset();
  feedback.mockReset();
  resetExtractStoreForTests();
  seed(library());
  resetStore({ examProgramme: 'ibdp', ibdpProfile: hlProfile });
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

const advance = (ms: number) => act(async () => { vi.advanceTimersByTime(ms); });
const reply = { reply: 'Que pensez-vous de ce passage ?', move: 'follow_up', theme_id: 'identities', source: 'groq' };
const typeAndSend = (text: string) => {
  if (!screen.queryByTestId('oral-typed')) fireEvent.click(screen.getByTestId('oral-type-toggle'));
  fireEvent.change(screen.getByTestId('oral-typed'), { target: { value: text } });
  fireEvent.click(screen.getByTestId('oral-send'));
};
const offeredIds = () => screen.getAllByTestId(/^oral-choose-/).map((b) => b.getAttribute('data-testid')!.replace('oral-choose-', ''));
async function toPresentation() {
  view();
  fireEvent.click(screen.getByTestId('oral-begin'));
  const [id] = offeredIds();
  fireEvent.click(screen.getByTestId(`oral-choose-${id}`));
  fireEvent.click(screen.getByTestId('oral-start-early'));
  await waitFor(() => expect(screen.getByTestId('oral-presenting')).toBeTruthy());
  return id;
}

describe('library', () => {
  it('adds two works, pastes an extract with a live word count, and refuses text outside 150–450 words', () => {
    seed(null);
    resetStore({ examProgramme: 'ibdp', ibdpProfile: hlProfile });
    view();
    expect((screen.getByTestId('oral-begin') as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(screen.getByTestId('lib-work-title'), { target: { value: 'Le Petit Prince' } });
    fireEvent.change(screen.getByTestId('lib-work-author'), { target: { value: 'Saint-Exupéry' } });
    fireEvent.click(screen.getByTestId('lib-work-save'));
    const wid = loadExtractLibrary()!.works[0].id;
    const text = screen.getByTestId(`lib-extract-text-${wid}`);
    fireEvent.change(text, { target: { value: words(100) } });
    expect(screen.getByTestId(`lib-extract-count-${wid}`).textContent).toMatch(/100 words/);
    expect(screen.getByTestId(`lib-extract-error-${wid}`).textContent).toMatch(/Too short/);
    expect((screen.getByTestId(`lib-extract-save-${wid}`) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(text, { target: { value: words(451) } });
    expect(screen.getByTestId(`lib-extract-error-${wid}`).textContent).toMatch(/Too long/);
    fireEvent.change(text, { target: { value: words(300) } });
    expect(screen.getByTestId(`lib-extract-count-${wid}`).textContent).toMatch(/300 words/);
    expect(screen.queryByTestId(`lib-extract-error-${wid}`)).toBeNull();
    fireEvent.click(screen.getByTestId(`lib-extract-save-${wid}`));
    expect(loadExtractLibrary()!.extracts).toHaveLength(1);
    expect(localStorage.getItem('frenchCoach_ibdpExtracts')).toContain(wid);
  });

  it('keeps the form and says so when a save does not stick (another tab removed the work; full storage)', () => {
    view();
    fireEvent.click(screen.getByTestId('lib-extract-edit-e1'));
    const box = screen.getByTestId('lib-extract-text-w1') as HTMLTextAreaElement;
    fireEvent.change(box, { target: { value: words(180, 'z') } });
    // another tab removes the work meanwhile
    localStorage.setItem('frenchCoach_ibdpExtracts', JSON.stringify({ works: [library().works[1]], extracts: [library().extracts[2]] }));
    fireEvent.click(screen.getByTestId('lib-extract-save-w1'));
    expect(screen.getByTestId('lib-extract-save-failed-w1').textContent).toBe('Couldn’t save this on this device. Your text is still here.');
    expect((screen.getByTestId('lib-extract-text-w1') as HTMLTextAreaElement).value).toBe(words(180, 'z'));
  });

  it('a work form keeps its text on a failed save', () => {
    seed(null);
    localStorage.setItem('frenchCoach_ibdpExtracts', '{not json');
    resetStore({ examProgramme: 'ibdp', ibdpProfile: hlProfile });
    view();
    fireEvent.change(screen.getByTestId('lib-work-title'), { target: { value: 'Titre' } });
    fireEvent.change(screen.getByTestId('lib-work-author'), { target: { value: 'Auteur' } });
    fireEvent.click(screen.getByTestId('lib-work-save'));
    expect(screen.getByTestId('lib-work-save-failed').getAttribute('role')).toBe('alert');
    expect((screen.getByTestId('lib-work-title') as HTMLInputElement).value).toBe('Titre');
    expect(localStorage.getItem('frenchCoach_ibdpExtracts')).toBe('{not json');
  });

  it('allows only two works', () => {
    view();
    expect(screen.queryByTestId('lib-add-work')).toBeNull();
    cleanup();
    seed({ works: [library().works[0]], extracts: [] });
    resetStore({ examProgramme: 'ibdp', ibdpProfile: hlProfile });
    view();
    expect(screen.getByTestId('lib-add-work')).toBeTruthy();
  });

  it('edits and deletes a work and an extract', () => {
    view();
    fireEvent.click(screen.getByTestId('lib-extract-edit-e1'));
    const box = screen.getByTestId('lib-extract-text-w1') as HTMLTextAreaElement;
    expect(box.value).toBe(words(200, 'a'));
    fireEvent.change(box, { target: { value: words(180, 'z') } });
    fireEvent.click(screen.getByTestId('lib-extract-save-w1'));
    expect(loadExtractLibrary()!.extracts.find((e) => e.id === 'e1')?.text).toBe(words(180, 'z'));
    fireEvent.click(screen.getByTestId('lib-extract-delete-e2'));
    fireEvent.click(screen.getByTestId('lib-extract-delete-confirm-e2'));
    expect(loadExtractLibrary()!.extracts.map((e) => e.id)).toEqual(['e1', 'e3']);
    fireEvent.click(screen.getByTestId('lib-work-edit-w2'));
    fireEvent.change(screen.getByTestId('lib-work-title'), { target: { value: 'Titre corrigé' } });
    fireEvent.click(screen.getByTestId('lib-work-save'));
    expect(loadExtractLibrary()!.works[1].title).toBe('Titre corrigé');
    fireEvent.click(screen.getByTestId('lib-work-delete-w2'));
    fireEvent.click(screen.getByTestId('lib-work-delete-confirm-w2'));
    const after = loadExtractLibrary()!;
    expect(after.works.map((w) => w.id)).toEqual(['w1']);
    expect(after.extracts.every((e) => e.workId === 'w1')).toBe(true);
    expect((screen.getByTestId('oral-begin') as HTMLButtonElement).disabled).toBe(true);
  });

  it('says in plain words where extracts come from, that they stay on the device, and that none ship', () => {
    view();
    const text = screen.getByTestId('extract-library').textContent ?? '';
    expect(text).toMatch(/two literary works you studied/);
    expect(text).toMatch(/written in French originally/);
    expect(text).toMatch(/stay on this device/);
    expect(text).toMatch(/does not include extracts from set works/);
    expect(screen.getByTestId('lib-rehearse').textContent).toBe('Practise with other passages from your works, not the extract your teacher has chosen for your exam: the real oral must not be rehearsed.');
  });

  it('the demo works are a session-only choice: labelled public domain with Wikisource links, usable, never saved', async () => {
    seed(null);
    resetStore({ examProgramme: 'ibdp', ibdpProfile: hlProfile });
    view();
    fireEvent.click(screen.getByTestId('lib-demo-on'));
    expect(screen.getByTestId('lib-demo-panel').textContent).toMatch(/public domain/i);
    for (const e of DEMO_EXTRACTS) expect(screen.getByTestId(`demo-source-${e.id}`).getAttribute('href')).toBe(e.sourceUrl);
    expect((screen.getByTestId('oral-begin') as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(screen.getByTestId('oral-begin'));
    expect(screen.getByTestId('oral-demo-note')).toBeTruthy();
    expect(offeredIds()).toHaveLength(2);
    expect(loadExtractLibrary()).toBeNull();
    expect(localStorage.getItem('frenchCoach_ibdpExtracts')).toBeNull();
    expect(Object.keys(localStorage).filter((k) => k.includes('ibdpExtracts'))).toEqual([]);
  });
});

describe('preparation', () => {
  it('counts down from 20:00 and offers one extract from each work, with title, author and text', () => {
    for (let i = 0; i < 20; i++) {
      view();
      fireEvent.click(screen.getByTestId('oral-begin'));
      expect(screen.getByTestId('oral-prep-timer').textContent).toContain('20:00');
      const ids = offeredIds();
      expect(ids).toHaveLength(2);
      const lib = library();
      const works = ids.map((id) => lib.extracts.find((e) => e.id === id)!.workId);
      expect([...works].sort()).toEqual(['w1', 'w2']);
      for (const id of ids) {
        const e = lib.extracts.find((x) => x.id === id)!;
        const w = lib.works.find((x) => x.id === e.workId)!;
        const card = screen.getByTestId(`extract-${id}`);
        expect(card.textContent).toContain(w.title);
        expect(card.textContent).toContain(w.author);
        expect(within(card).getByTestId(`extract-${id}-text`).textContent).toBe(e.text);
      }
      cleanup();
    }
  });

  it('keeps counting past 15 minutes and starts by itself at 20:00', async () => {
    view();
    fireEvent.click(screen.getByTestId('oral-begin'));
    await advance(900_000);
    expect(screen.getByTestId('oral-prep-timer').textContent).toContain('5:00');
    expect(screen.queryByTestId('oral-presenting')).toBeNull();
    await advance(300_000);
    await waitFor(() => expect(screen.getByTestId('oral-presenting')).toBeTruthy());
    expect(screen.getByTestId('oral-extract-ref')).toBeTruthy();
  });

  it('caps notes at 10 lines and keeps them off every request', async () => {
    turn.mockResolvedValue(reply);
    view();
    fireEvent.click(screen.getByTestId('oral-begin'));
    fireEvent.change(screen.getByTestId('oral-notes'), { target: { value: Array.from({ length: 14 }, (_, i) => `idée ${i + 1}`).join('\n') } });
    expect((screen.getByTestId('oral-notes') as HTMLTextAreaElement).value.split('\n')).toHaveLength(10);
    fireEvent.click(screen.getByTestId(`oral-choose-${offeredIds()[0]}`));
    fireEvent.click(screen.getByTestId('oral-start-early'));
    await waitFor(() => expect(screen.getByTestId('oral-notes-ref').textContent).toContain('idée 1'));
    typeAndSend('Ma présentation.');
    await waitFor(() => expect(turn).toHaveBeenCalled());
    expect(JSON.stringify(turn.mock.calls[0][0])).not.toContain('idée');
  });
});

describe('the HL run', () => {
  const fb = (cultural: unknown) => ({
    edition: 'LB2020', scope_note: 'A practice HL individual oral, judged from transcripts.', coaching: 'Bien.', model_used: 'groq',
    marks: { A: 7, B1: 5, total: 20 }, cultural_link: cultural,
    criteria: [
      { criterion: 'A', status: 'banded', band_key: bandKey('oral', 'HL', 'A', 2), evidence: [], next_step: '', part_scope: 'The whole oral (Parts 1–3).' },
      { criterion: 'B1', status: 'banded', band_key: bandKey('oral', 'HL', 'B1', 2), evidence: [], next_step: '', part_scope: 'Part 1: the presentation, against the literary extract.' },
      { criterion: 'B2', status: 'insufficient_evidence', band_key: null, evidence: [], next_step: '', part_scope: 'Parts 2 and 3: the conversation.' },
      { criterion: 'C', status: 'insufficient_evidence', band_key: null, evidence: [], next_step: '', part_scope: 'Parts 2 and 3: the conversation.' },
    ],
  });

  it('sends the extract and never a stimulus; Part 2 has no theme_id; Part 3 opens on any theme; one full feedback call; no cultural card, no mark', async () => {
    turn.mockResolvedValue(reply);
    const id = await toPresentation();
    const lib = library();
    const chosen = lib.extracts.find((e) => e.id === id)!;
    const work = lib.works.find((w) => w.id === chosen.workId)!;
    const extract = { work_title: work.title, author: work.author, text: chosen.text };
    expect(screen.getByTestId('oral-timer').textContent).toContain('aim for 3:00');
    expect(screen.getByTestId('oral-extract').textContent).toContain(work.title);

    typeAndSend('Dans cet extrait, le narrateur parle de sa solitude.');
    await waitFor(() => expect(turn).toHaveBeenCalledTimes(1));
    const p2 = turn.mock.calls[0][0];
    expect(p2).toMatchObject({ level: 'HL', part: 'part2', opening_question: '', history: [], candidate_transcript: '', themes_covered: [], wrap_up: false, extract, presentation: 'Dans cet extrait, le narrateur parle de sa solitude.' });
    expect('stimulus' in p2).toBe(false);
    expect('theme_id' in p2).toBe(false);

    await waitFor(() => expect(screen.getByTestId('oral-candidate')).toBeTruthy());
    typeAndSend('Je pense que oui.');
    await waitFor(() => expect(turn).toHaveBeenCalledTimes(2));
    expect(turn.mock.calls[1][0]).toMatchObject({ part: 'part2', extract, themes_covered: [] });
    expect('theme_id' in turn.mock.calls[1][0]).toBe(false);
    await waitFor(() => expect(screen.getByTestId('oral-candidate')).toBeTruthy());

    await advance(300_000);
    await waitFor(() => expect(screen.getByTestId('oral-part').textContent).toMatch(/Part 3/));
    expect(screen.queryByTestId('oral-extract-ref')).toBeNull();
    await waitFor(() => expect(screen.getByTestId('oral-candidate')).toBeTruthy());
    typeAndSend('Je voudrais voyager en Afrique.');
    await waitFor(() => expect(turn).toHaveBeenCalledTimes(3));
    const p3 = turn.mock.calls[2][0];
    expect(p3).toMatchObject({ part: 'part3', extract });
    expect('stimulus' in p3).toBe(false);
    expect(typeof p3.theme_id).toBe('string');
    expect(p3.themes_covered).toEqual([p3.theme_id]);

    feedback.mockResolvedValue(fb(null));
    await advance(360_000);
    await waitFor(() => expect(feedback).toHaveBeenCalledTimes(1));
    const req = feedback.mock.calls[0][0];
    expect(req).toMatchObject({ level: 'HL', part: 'full', edition: 'LB2020', extract, presentation: 'Dans cet extrait, le narrateur parle de sa solitude.' });
    expect('stimulus' in req).toBe(false);
    expect(req.durations).toEqual(expect.objectContaining({ part2_sec: 300, part3_sec: 360 }));
    expect(req.transcript.every((l: { part?: string }) => l.part === 'part2' || l.part === 'part3')).toBe(true);

    await waitFor(() => expect(screen.getByTestId('oral-feedback')).toBeTruthy());
    expect(screen.queryByTestId('cultural-link')).toBeNull();
    expect(screen.getByTestId('descriptor-B1')).toBeTruthy();
    expect(screen.getByTestId('oral-feedback').textContent).toContain('Your presentation best matched this description:');
    const text = screen.getByTestId('oral-feedback').textContent ?? '';
    expect(text).not.toMatch(/marks?\b.*\d|\bgrade\b|\b20\b|\b7\b/i);
    expect(text).not.toMatch(/official/i);
  });

  it('shows no cultural-link card even when a response carries one at HL', async () => {
    turn.mockResolvedValue(reply);
    feedback.mockResolvedValue(fb({ present: true, quote: 'un lien' }));
    await toPresentation();
    typeAndSend('Ma présentation.');
    await waitFor(() => expect(screen.getByTestId('oral-candidate')).toBeTruthy());
    fireEvent.click(screen.getByTestId('oral-end'));
    await waitFor(() => expect(screen.getByTestId('oral-feedback')).toBeTruthy());
    expect(screen.queryByTestId('cultural-link')).toBeNull();
  });

  it('is honest: not affiliated, never "official", never a mark or a predicted grade', () => {
    view();
    const text = screen.getByTestId('oral-setup').textContent ?? '';
    expect(text).toMatch(/not the real oral/i);
    expect(text).toMatch(/not affiliated with or endorsed by the International Baccalaureate/i);
    expect(text).toMatch(/never a mark or a predicted grade/i);
    expect(text).not.toMatch(/official/i);
  });

  it('keeps the library out of storage-wide leaks: nothing but its own key holds the extract text', async () => {
    turn.mockResolvedValue(reply);
    await toPresentation();
    const holders = Object.entries({ ...localStorage }).filter(([, v]) => String(v).includes(words(200, 'a').slice(0, 40)));
    expect(holders.every(([k]) => k.includes('ibdpExtracts'))).toBe(true);
  });
});
