// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { PAPER1_CONTEXT_NOTE, PAPER1_CRITERIA, bandKey } from '../../../../domain/ibdp';
import type { IbdpMarks, Paper1FeedbackResponse } from '../../ibdpApi';
import { MARKS_UNCALIBRATED_COPY } from '../../MarksView';
import { FEEDBACK_FOOTER } from '../../part3/FeedbackView';
import { Paper1FeedbackView } from '../Paper1FeedbackView';
import { CONTEXT_NOTE_LEAD, NOT_JUDGED_COPY, UNCLEAR_COPY, WRITING_BELOW_FIRST_COPY } from '../copy';

afterEach(cleanup);

const item = (verdict: 'met' | 'partly' | 'missed' | 'unclear', quote: string | null = 'Chers élèves de mon lycée', why = 'Addresses the readers.') => ({ verdict, quote, why });
const base = (over: Partial<Paper1FeedbackResponse> = {}): Paper1FeedbackResponse => ({
  edition: 'LB2020',
  scope_note: 'Practice feedback on one Paper 1 response. The word range is shown for reference only: the guide does not say what happens outside it.',
  measures: { words: 312, range: { min: 250, max: 400 }, inside_range: true, paragraphs: 4 },
  task_fit: { context: item('met'), purpose: item('partly'), audience: item('missed', 'Cher ami'), text_type: item('unclear', null, '') },
  context_note: false,
  criteria: [
    { criterion: 'A', status: 'banded', band_key: bandKey('paper1', 'SL', 'A', 3), evidence: [{ quote: 'je vais au lycée', why: 'Simple structures.' }], next_step: 'Vary your connectors.' },
    { criterion: 'B', status: 'banded', band_key: bandKey('paper1', 'SL', 'B', 2), evidence: [], next_step: 'Develop one idea.' },
    { criterion: 'C', status: 'banded', band_key: bandKey('paper1', 'SL', 'C', 0), evidence: [], next_step: '' },
  ],
  coaching: 'Start by checking who your reader is.',
  marks: null,
  model_used: 'groq',
  ...over,
});
const text = () => document.body.textContent ?? '';
const MARK_PATTERNS = [/\b\d+\s*\/\s*\d+\b/, /\b\d+\s*(marks?|points?|pts)\b/i, /\bscore\b/i, /\bgrade\b/i, /\bband\s*\d\b/i, /\bmarks?:/i];

describe('Paper1FeedbackView', () => {
  it('shows task fit first, then the criteria, then length and coaching', () => {
    render(<Paper1FeedbackView level="SL" feedback={base()} />);
    const fit = screen.getByTestId('task-fit');
    const a = screen.getByTestId('criterion-A');
    const length = screen.getByTestId('paper1-length');
    const coaching = screen.getByTestId('paper1-coaching');
    const follows = (x: Element, y: Element) => !!(x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(follows(fit, a)).toBe(true);
    expect(follows(screen.getByTestId('criterion-C'), length)).toBe(true);
    expect(follows(length, coaching)).toBe(true);
    expect(screen.getByTestId('task-fit-context-verdict').textContent).toBe('Met');
    expect(screen.getByTestId('task-fit-purpose-verdict').textContent).toBe('Partly met');
    expect(screen.getByTestId('task-fit-audience-verdict').textContent).toBe('Not met');
    expect(screen.getByTestId('task-fit-audience').textContent).toContain('Cher ami');
    expect(screen.getByTestId('task-fit-text_type-unclear').textContent).toBe(UNCLEAR_COPY);
  });

  it('quotes the guide’s p.35 note, verbatim and cited, only when the backend flags it', () => {
    const { unmount } = render(<Paper1FeedbackView level="SL" feedback={base()} />);
    expect(screen.queryByTestId('context-note')).toBeNull();
    unmount();
    render(<Paper1FeedbackView level="SL" feedback={base({ context_note: true })} />);
    const note = screen.getByTestId('context-note');
    expect(note.textContent).toContain(PAPER1_CONTEXT_NOTE.text);
    expect(note.textContent).toContain('Language B guide, p.35');
    expect(note.textContent?.indexOf(CONTEXT_NOTE_LEAD)).toBe(0);
    const fit = screen.getByTestId('task-fit');
    expect(fit.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(note.compareDocumentPosition(screen.getByTestId('criterion-A')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('renders the sourced descriptor for each band_key of this level, and the first-band copy for band 0', () => {
    render(<Paper1FeedbackView level="SL" feedback={base()} />);
    const a3 = PAPER1_CRITERIA.SL[0].bands[3].descriptor;
    expect(screen.getByTestId('descriptor-A').textContent).toContain(a3[0]);
    expect(screen.getByTestId('descriptor-B').textContent).toContain(PAPER1_CRITERIA.SL[1].bands[2].descriptor[0]);
    expect(screen.getByTestId('criterion-C').textContent).toContain(WRITING_BELOW_FIRST_COPY);
    expect(screen.getByTestId('criterion-A').textContent).toContain('je vais au lycée');
  });

  it('ignores a band_key from another level, another component or another criterion', () => {
    const fb = base({
      criteria: [
        { criterion: 'A', status: 'banded', band_key: bandKey('paper1', 'HL', 'A', 3), evidence: [], next_step: '' },
        { criterion: 'B', status: 'banded', band_key: bandKey('oral', 'SL', 'A', 3), evidence: [], next_step: '' },
        { criterion: 'C', status: 'banded', band_key: bandKey('paper1', 'SL', 'B', 2), evidence: [], next_step: '' },
      ],
    });
    render(<Paper1FeedbackView level="SL" feedback={fb} />);
    for (const id of ['A', 'B', 'C']) {
      expect(screen.queryByTestId(`descriptor-${id}`)).toBeNull();
      expect(screen.getByTestId(`insufficient-${id}`)).toBeTruthy();
    }
  });

  it('renders no mark, band number, grade or score when marks is null or malformed', () => {
    const fb = base({ marks: { A: 9, B: 8, C: 4, total: 21, out_of: 30 } as unknown as IbdpMarks, context_note: true });
    render(<Paper1FeedbackView level="SL" feedback={fb} />);
    const t = text();
    for (const re of MARK_PATTERNS) expect(t).not.toMatch(re);
    expect(t).not.toContain('21');
    expect(t).not.toMatch(/\b(?:6|7|8|9|10|11|12)\s*[–-]\s*(?:7|8|9|10|11|12)\b/); // no band ranges
  });

  it('shows the word count with the range and no deduction language, in or out of the range', () => {
    for (const words of [120, 312, 700]) {
      const { unmount } = render(<Paper1FeedbackView level="SL" feedback={base({ measures: { words, range: { min: 250, max: 400 }, inside_range: words >= 250 && words <= 400, paragraphs: 3 } })} />);
      expect(screen.getByTestId('paper1-words').textContent).toBe(`${words} words · Guide range: 250–400 words`);
      expect(text()).not.toMatch(/penal|deduct|too (long|short)|lose|lost|over the|under the|exceed|fail/i);
      unmount();
    }
  });

  it('an unjudged response says why and shows no criterion, task fit or note', () => {
    const fb = base({ model_used: 'none', context_note: true, criteria: [{ criterion: 'A', status: 'insufficient_evidence', band_key: null, evidence: [], next_step: '' }], coaching: 'Write a complete response.' });
    render(<Paper1FeedbackView level="SL" feedback={fb} />);
    expect(screen.getByTestId('paper1-not-judged').textContent).toContain(NOT_JUDGED_COPY);
    expect(screen.queryByTestId('task-fit')).toBeNull();
    expect(screen.queryByTestId('context-note')).toBeNull();
    expect(screen.queryByTestId('criterion-A')).toBeNull();
    expect(screen.getByTestId('paper1-coaching').textContent).toContain('Write a complete response.');
    expect(screen.getByTestId('paper1-footer').textContent).toBe(FEEDBACK_FOOTER);
  });

  it('the footer says it is practice feedback, not an IB mark', () => {
    render(<Paper1FeedbackView level="HL" feedback={base({ criteria: [{ criterion: 'A', status: 'banded', band_key: bandKey('paper1', 'HL', 'A', 2), evidence: [], next_step: '' }] })} />);
    expect(screen.getByTestId('paper1-footer').textContent).toBe('Practice feedback, not an IB mark. Not affiliated with or endorsed by the International Baccalaureate.');
    expect(screen.getByTestId('descriptor-A').textContent).toContain(PAPER1_CRITERIA.HL[0].bands[2].descriptor[0]);
  });

  it('with marks: N / max per criterion, the total, the uncalibrated line, and no grade', () => {
    const marks: IbdpMarks = { A: { mark: 8, max: 12 }, B: { mark: 7, max: 12 }, C: { mark: 4, max: 6 } };
    render(<Paper1FeedbackView level="SL" feedback={base({ marks, marks_calibrated: false })} />);
    expect(screen.getByTestId('mark-A').textContent).toBe('8 / 12');
    expect(screen.getByTestId('mark-B').textContent).toBe('7 / 12');
    expect(screen.getByTestId('mark-C').textContent).toBe('4 / 6');
    expect(screen.getByTestId('marks-total').textContent).toBe('Total: 19 / 30');
    expect(screen.getByTestId('marks-note').textContent).toBe(MARKS_UNCALIBRATED_COPY);
    expect(text()).not.toMatch(/\bgrade\b|predicted|your (mark|score)/i);
    cleanup();
    render(<Paper1FeedbackView level="SL" feedback={base({ marks, marks_calibrated: true })} />);
    expect(screen.getByTestId('marks-note').textContent).toBe('Practice estimate.');
  });

  it('shows no marks card when the response was not judged', () => {
    const marks: IbdpMarks = { A: { mark: 8, max: 12 } };
    render(<Paper1FeedbackView level="SL" feedback={base({ marks, model_used: 'none' })} />);
    expect(screen.queryByTestId('marks-total-card')).toBeNull();
  });
});
