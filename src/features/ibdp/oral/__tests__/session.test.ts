import { describe, expect, it } from 'vitest';
import { VISUAL_STIMULI } from '../../../../data/ibdp/stimuli';
import {
  NOTES_MAX_LINES,
  PART1_END_LINE,
  PART3_INTRO_LINE,
  PREP_SEC,
  capNotes,
  prepSeconds,
  examinerLine,
  feedbackRequest,
  initialState,
  oralReducer,
  partBounds,
  pickPart3Opening,
  pickTwoStimuli,
  turnRequest,
  HOLD_LIMIT_SEC,
  type OralAction,
  type OralState,
} from '../session';

const run = (state: OralState, ...actions: OralAction[]) => actions.reduce(oralReducer, state);
const stim = VISUAL_STIMULI[0];
const other = VISUAL_STIMULI.find((s) => s.themeId !== stim.themeId)!;
const q3 = pickPart3Opening('SL', stim.themeId, () => 0);
const resp = (over: Record<string, string> = {}) => ({ reply: 'Pourquoi ?', move: 'follow_up', theme_id: stim.themeId, source: 'groq', ...over }) as never;

const prep = () => run(initialState('SL'), { type: 'begin_prep', options: [stim.id, other.id], requestId: 'req-1' });
const presenting = () => run(prep(), { type: 'choose', stimulusId: stim.id }, { type: 'start_presentation', stimulus: stim, part3Question: q3 });
const part2 = () => run(presenting(), { type: 'presentation_submit', text: 'Sur cette photo on voit des gens.', turnId: 't0' }, { type: 'examiner_done' });
/** Part 2 with the examiner's opening already delivered: the learner's turn. */
const part2Turn = () => run(part2(), { type: 'turn_ok', response: resp() }, { type: 'examiner_done' });
const tickP = (s: OralState, sec: number) => oralReducer(s, { type: 'tick', part: s.part, elapsedSec: sec });
const answer = (s: OralState, text = 'Je pense que oui.', id = 't1') => oralReducer(s, { type: 'candidate_submit', text, turnId: id });

describe('timings come from the sourced format', () => {
  it('reads 3–4, 4–5 and 5–6 minutes', () => {
    expect(partBounds('SL', 'part1')).toEqual({ minSec: 180, maxSec: 240 });
    expect(partBounds('SL', 'part2')).toEqual({ minSec: 240, maxSec: 300 });
    expect(partBounds('SL', 'part3')).toEqual({ minSec: 300, maxSec: 360 });
  });
});

describe('two stimuli', () => {
  it('are always from different themes, whatever the random numbers', () => {
    for (let i = 0; i < 200; i++) {
      const [a, b] = pickTwoStimuli();
      expect(a.themeId).not.toBe(b.themeId);
    }
    const [a, b] = pickTwoStimuli(() => 0);
    expect(a.themeId).not.toBe(b.themeId);
  });
});

describe('preparation', () => {
  it('counts 15:00, may start early once an image is chosen, and flags expiry', () => {
    let s = prep();
    expect(s.phase).toBe('prep');
    expect(PREP_SEC).toBe(900);
    expect(oralReducer(s, { type: 'choose', stimulusId: 'not-offered' }).chosenId).toBeNull();
    s = oralReducer(s, { type: 'prep_tick', elapsedSec: 899 });
    expect(s.prepExpired).toBe(false);
    expect(oralReducer(s, { type: 'prep_tick', elapsedSec: 900 }).prepExpired).toBe(true);
    s = presenting();
    expect(s.phase).toBe('presentation');
    expect(s.material).toMatchObject({ kind: 'stimulus', id: stim.id, theme_id: stim.themeId, description: stim.appAlt, place: stim.appPlace });
    expect(s.themesCovered).toEqual([stim.themeId]);
  });
  it('caps the notes at 10 lines and keeps them out of everything sent', () => {
    const twelve = Array.from({ length: 12 }, (_, i) => `point ${i + 1}`).join('\n');
    expect(capNotes(twelve).split('\n')).toHaveLength(NOTES_MAX_LINES);
    const s = oralReducer(prep(), { type: 'notes', text: twelve });
    expect(s.notes.split('\n')).toHaveLength(10);
    const started = run(s, { type: 'start_presentation', stimulus: stim, part3Question: q3 }, { type: 'presentation_submit', text: 'Bonjour.', turnId: 't' }, { type: 'examiner_done' });
    expect(JSON.stringify(turnRequest(started))).not.toContain('point 1');
  });
  it('refuses a Part 3 opener on the stimulus theme', () => {
    const same = pickPart3Opening('SL', other.themeId, () => 0);
    expect(oralReducer(prep(), { type: 'start_presentation', stimulus: stim, part3Question: { ...same, themeId: stim.themeId } }).phase).toBe('prep');
  });
});

describe('Part 1', () => {
  it('holds the 4:00 cut as a flag for the screen, and ignores other parts’ ticks', () => {
    let s = tickP(presenting(), 239);
    expect(s.presentationCut).toBe(false);
    s = tickP(s, 240);
    expect(s.presentationCut).toBe(true);
    expect(s.phase).toBe('presentation');
    expect(oralReducer(presenting(), { type: 'tick', part: 'part3', elapsedSec: 999 }).elapsedSec).toBe(0);
  });
  it('submitting goes to the local interlude line, then the Part 2 opening request (empty history, presentation, stimulus)', () => {
    let s = run(presenting(), { type: 'presentation_submit', text: '  Sur cette photo.  ', turnId: 't0' });
    expect(s.phase).toBe('interlude');
    expect(examinerLine(s)).toBe(PART1_END_LINE);
    expect(PART1_END_LINE).toBe('Merci. Parlons maintenant un peu plus de ta présentation.');
    s = oralReducer(s, { type: 'examiner_done' });
    expect(s.phase).toBe('waiting');
    expect(turnRequest(s)).toEqual({
      turn_id: 't0', level: 'SL', part: 'part2', theme_id: stim.themeId, opening_question: '', history: [], candidate_transcript: '',
      elapsed_sec: 0, themes_covered: [stim.themeId], wrap_up: false,
      stimulus: { theme_id: stim.themeId, description: stim.appAlt, place: stim.appPlace }, presentation: 'Sur cette photo.',
    });
  });
  it('truncates a presentation to what the backend reads', () => {
    const s = run(presenting(), { type: 'presentation_submit', text: 'a'.repeat(4000), turnId: 't' });
    expect(s.presentation).toHaveLength(3000);
  });
});

describe('Part 2', () => {
  it('stays on the stimulus theme whatever the reply says', () => {
    let s = part2Turn();
    s = oralReducer(answer(s), { type: 'turn_ok', response: resp({ move: 'new_theme', theme_id: 'experiences' }) });
    expect(s.themeId).toBe(stim.themeId);
    expect(s.themesCovered).toEqual([stim.themeId]);
  });
  it('sends wrap_up from 4:00, not before; the reply is the closing line and Part 3 follows', () => {
    expect(turnRequest(answer(tickP(part2Turn(), 239))).wrap_up).toBe(false);
    let s = answer(tickP(part2Turn(), 240));
    const req = turnRequest(s);
    expect(req).toMatchObject({ part: 'part2', wrap_up: true, candidate_transcript: 'Je pense que oui.' });
    expect(req.history.map((l) => l.speaker)).toEqual(['examiner']);
    s = oralReducer(s, { type: 'turn_ok', response: resp() });
    expect(s.phase).toBe('wrapping');
    s = oralReducer(s, { type: 'examiner_done' });
    expect(s.part).toBe('part3');
    expect(s.phase).toBe('examiner_speaking');
    expect(s.durations.part2).toBe(240);
  });
  it('forces the end at 5:00 but holds it while the learner is answering', () => {
    let s = oralReducer(part2Turn(), { type: 'answering', value: true });
    s = tickP(s, 300);
    expect(s.phase).toBe('candidate_turn');
    expect(s.forceEnd).toBe(true);
    // the held answer arrives: it is kept, and Part 3 starts (no further examiner reply)
    const after = answer(s, 'Ma réponse finale.');
    expect(after.part).toBe('part3');
    expect(after.history.some((l) => l.text === 'Ma réponse finale.' && l.part === 'part2')).toBe(true);
    // the held answer produced nothing: also on to Part 3
    expect(oralReducer(s, { type: 'answering', value: false }).part).toBe('part3');
  });
  it('at 5:00 with a request in flight, delivers that reply as the closing line, then Part 3', () => {
    let s = tickP(answer(part2Turn()), 300);
    expect(s.phase).toBe('waiting');
    expect(s.forceEnd).toBe(true);
    s = oralReducer(s, { type: 'turn_ok', response: resp() });
    expect(s.phase).toBe('wrapping');
    expect(oralReducer(s, { type: 'examiner_done' }).part).toBe('part3');
  });
  it('ends straight into Part 3 at 5:00 when idle', () => {
    expect(tickP(part2Turn(), 300).part).toBe('part3');
  });
});

describe('Part 3', () => {
  const inPart3 = () => tickP(part2Turn(), 300);
  it('opens locally with the signal line and a bank question from another theme, both themes covered', () => {
    const s = inPart3();
    expect(PART3_INTRO_LINE).toBe('Passons maintenant à la discussion générale.');
    expect(s.themeId).not.toBe(stim.themeId);
    expect(s.themesCovered).toEqual([stim.themeId, q3.themeId]);
    expect(examinerLine(s)).toBe(`${PART3_INTRO_LINE} ${q3.fr}`);
    expect(s.elapsedSec).toBe(0);
  });
  it('pickPart3Opening never returns the stimulus theme', () => {
    for (const theme of new Set(VISUAL_STIMULI.map((v) => v.themeId))) {
      for (let i = 0; i < 30; i++) expect(pickPart3Opening('SL', theme).themeId).not.toBe(theme);
    }
  });
  it('turns carry the opener, Part 3 history only and the stimulus; wrap_up from 5:00; end at 6:00 → feedback', () => {
    let s = oralReducer(inPart3(), { type: 'examiner_done' });
    s = answer(s, 'Oui, bien sûr.', 't9');
    const req = turnRequest(s);
    expect(req).toMatchObject({ part: 'part3', opening_question: q3.fr, wrap_up: false, stimulus: { theme_id: stim.themeId } });
    expect(req.history).toHaveLength(1);
    expect(req.themes_covered).toEqual([stim.themeId, q3.themeId]);
    expect(tickP(oralReducer(inPart3(), { type: 'examiner_done' }), 360).phase).toBe('feedback_loading');
  });
});

describe('the feedback request', () => {
  it('is part full with the stimulus, presentation, tagged lines and durations', () => {
    let s = answer(tickP(part2Turn(), 250), 'Réponse deux.');
    s = run(s, { type: 'turn_ok', response: resp() }, { type: 'examiner_done' }, { type: 'examiner_done' });
    s = answer(tickP(s, 100), 'Réponse trois.', 't3');
    s = run(s, { type: 'turn_ok', response: resp({ move: 'close' }) }, { type: 'examiner_done' });
    expect(s.phase).toBe('feedback_loading');
    const req = feedbackRequest(s);
    expect(req).toMatchObject({
      request_id: 'req-1', level: 'SL', part: 'full', edition: 'LB2020', presentation: 'Sur cette photo on voit des gens.',
      stimulus: { theme_id: stim.themeId, description: stim.appAlt, place: stim.appPlace },
    });
    expect(req.transcript.every((l) => 'part' in l && (l.part === 'part2' || l.part === 'part3'))).toBe(true);
    expect(req.durations).toMatchObject({ part2_sec: 250, part3_sec: 100 });
    expect(req.duration_sec).toBe(req.durations!.presentation_sec + 250 + 100);
  });
  it('errors keep the right retry and a limit error offers feedback on what was said', () => {
    let s = oralReducer(part2(), { type: 'turn_failed', error: { kind: 'daily_limit', message: 'x' } });
    expect(s.phase).toBe('error');
    s = oralReducer(s, { type: 'feedback_so_far' });
    expect(s.phase).toBe('feedback_loading');
    s = oralReducer(s, { type: 'feedback_failed', error: { kind: 'unavailable', message: 'x' } });
    expect(oralReducer(s, { type: 'retry' }).phase).toBe('feedback_loading');
  });
});

describe('hard limits', () => {
  it('holds a forced end for 60 s past the upper bound, then sets hardStop', () => {
    let s = oralReducer(part2Turn(), { type: 'answering', value: true });
    s = tickP(s, 300);
    expect(s.forceEnd).toBe(true);
    expect(s.hardStop).toBe(false);
    expect(tickP(s, 300 + HOLD_LIMIT_SEC - 1).hardStop).toBe(false);
    s = tickP(s, 300 + HOLD_LIMIT_SEC);
    expect(s.hardStop).toBe(true);
    expect(s.phase).toBe('candidate_turn');
    // the screen releases it: whatever it sends, or nothing, the part ends
    expect(oralReducer(s, { type: 'answering', value: false }).part).toBe('part3');
    expect(answer(s, 'Ce qui a été dit.').part).toBe('part3');
  });
  it('slices an answer to the backend’s 4,000 characters', () => {
    const s = answer(part2Turn(), 'a'.repeat(5000));
    expect(s.history[s.history.length - 1].text).toHaveLength(4000);
  });
});

describe('HL (extract material)', () => {
  const ex = (id: string) => ({ id, work_title: 'Livre', author: 'Autrice', text: 'Un extrait de texte.' });
  const q = pickPart3Opening('HL', null, () => 0);
  const hlPrep = () => run(initialState('HL'), { type: 'begin_prep', options: ['e1', 'e2'], requestId: 'req-hl' });
  const hlPresenting = () => run(hlPrep(), { type: 'start_presentation_extract', extract: ex('e1'), part3Question: q });

  it('reads 20 minutes of preparation from ORAL_FORMAT.HL and expires then, not at 15', () => {
    expect(prepSeconds('HL')).toBe(1200);
    expect(prepSeconds('SL')).toBe(900);
    expect(run(hlPrep(), { type: 'prep_tick', elapsedSec: 900 }).prepExpired).toBe(false);
    expect(run(hlPrep(), { type: 'prep_tick', elapsedSec: 1200 }).prepExpired).toBe(true);
  });
  it('an HL opener may be on any theme; SL still excludes the stimulus theme', () => {
    const themes = new Set(Array.from({ length: 80 }, () => pickPart3Opening('HL', null).themeId));
    expect(themes.size).toBeGreaterThan(1);
  });
  it('only the offered extract starts, and only at HL', () => {
    expect(run(hlPrep(), { type: 'start_presentation_extract', extract: ex('zz'), part3Question: q }).phase).toBe('prep');
    expect(run(prep(), { type: 'start_presentation_extract', extract: ex(other.id), part3Question: q }).phase).toBe('prep');
    expect(hlPresenting().material).toMatchObject({ kind: 'extract', id: 'e1', work_title: 'Livre' });
    expect(hlPresenting().themesCovered).toEqual([]);
  });
  it('turn requests carry the extract, never a stimulus; Part 2 has no theme_id', () => {
    const s = run(hlPresenting(), { type: 'presentation_submit', text: 'Voici.', turnId: 't0' }, { type: 'examiner_done' });
    const req = turnRequest(s);
    expect(req).toMatchObject({ level: 'HL', part: 'part2', themes_covered: [], extract: { work_title: 'Livre', author: 'Autrice', text: 'Un extrait de texte.' }, presentation: 'Voici.' });
    expect('stimulus' in req).toBe(false);
    expect('theme_id' in req).toBe(false);
  });
  it('a Part 2 reply does not add a theme; Part 3 carries the opener theme and the extract', () => {
    let s = run(hlPresenting(), { type: 'presentation_submit', text: 'Voici.', turnId: 't0' }, { type: 'examiner_done' });
    s = run(s, { type: 'turn_ok', response: { reply: 'Alors ?', move: 'new_theme', theme_id: 'experiences', source: 'groq' } });
    expect(s.themesCovered).toEqual([]);
    s = run(s, { type: 'examiner_done' }, { type: 'tick', part: 'part2', elapsedSec: 300 });
    expect(s.part).toBe('part3');
    s = run(s, { type: 'examiner_done' }, { type: 'candidate_submit', text: 'Je pense.', turnId: 't1' });
    const req = turnRequest(s);
    expect(req).toMatchObject({ part: 'part3', theme_id: q.themeId, themes_covered: [q.themeId], extract: { work_title: 'Livre' } });
    expect('stimulus' in req).toBe(false);
  });
  it('the full feedback request has extract + presentation and no stimulus', () => {
    const s = run(hlPresenting(), { type: 'presentation_submit', text: 'Voici.', turnId: 't0' }, { type: 'examiner_done' }, { type: 'end_now' });
    expect(s.phase).toBe('feedback_loading');
    const req = feedbackRequest(s);
    expect(req).toMatchObject({ level: 'HL', part: 'full', presentation: 'Voici.', extract: { author: 'Autrice' } });
    expect('stimulus' in req).toBe(false);
  });
  it('an extract is cut to the backend caps', () => {
    const s = run(hlPrep(), { type: 'start_presentation_extract', extract: { id: 'e1', work_title: 'T'.repeat(200), author: 'A'.repeat(200), text: 'x'.repeat(4000) }, part3Question: q });
    expect(s.material).toMatchObject({ kind: 'extract' });
    const m = s.material as { work_title: string; author: string; text: string };
    expect([m.work_title.length, m.author.length, m.text.length]).toEqual([120, 80, 3000]);
  });
});
