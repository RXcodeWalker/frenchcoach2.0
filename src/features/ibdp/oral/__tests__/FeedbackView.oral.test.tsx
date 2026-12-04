// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { bandByKey, bandKey } from '../../../../domain/ibdp';
import { BELOW_FIRST_PRESENTATION_COPY, CULTURAL_LINK_HEADING, NO_CULTURAL_LINK_COPY, PRESENTATION_INTRO, FeedbackView } from '../../part3/FeedbackView';
import type { OralFeedbackResponse } from '../../ibdpApi';

afterEach(cleanup);

const b1Key = bandKey('oral', 'SL', 'B1', 2);
const aKey = bandKey('oral', 'SL', 'A', 2);
const QUOTE = 'Au Sénégal, la famille élargie joue un rôle très important.';

const response = (over: Partial<OralFeedbackResponse> = {}): OralFeedbackResponse => ({
  edition: 'LB2020',
  scope_note: 'A practice SL individual oral, judged from transcripts.',
  criteria: [
    { criterion: 'A', status: 'banded', band_key: aKey, evidence: [], next_step: '', part_scope: 'The whole oral (Parts 1–3).' },
    { criterion: 'B1', status: 'banded', band_key: b1Key, evidence: [{ quote: 'Sur cette photo', why: 'A clear description.' }], next_step: 'Link it to a culture.', part_scope: 'Part 1: the presentation, against the stimulus.' },
    { criterion: 'B2', status: 'insufficient_evidence', band_key: null, evidence: [], next_step: '', part_scope: 'Parts 2 and 3: the conversation.' },
    { criterion: 'C', status: 'insufficient_evidence', band_key: null, evidence: [], next_step: '', part_scope: 'Parts 2 and 3: the conversation.' },
  ],
  coaching: 'Keep going.',
  cultural_link: { present: true, quote: QUOTE },
  marks: { A: 7, B1: 5, total: 20, grade: 6 },
  model_used: 'groq',
  ...over,
});

describe('FeedbackView for the SL simulator', () => {
  it('shows B1 with the presentation intro and the verbatim descriptor, each criterion’s part scope, and no mark', () => {
    render(<FeedbackView level="SL" feedback={response()} />);
    const root = screen.getByTestId('oral-feedback');
    expect(screen.getByTestId('scope-B1').textContent).toBe('Part 1: the presentation, against the stimulus.');
    expect(screen.getByTestId('scope-A').textContent).toBe('The whole oral (Parts 1–3).');
    expect(root.textContent).toContain(PRESENTATION_INTRO);
    const descriptor = bandByKey(b1Key)!.band.descriptor;
    for (const lineText of descriptor) expect(screen.getByTestId('descriptor-B1').textContent).toContain(lineText);
    expect(screen.getByTestId('insufficient-B2')).toBeTruthy();
    // marks is never read, even when present
    expect(root.textContent).not.toMatch(/marks?\b.*\d|\bgrade\b|\b20\b|\/\s*\d/i);
  });

  it('a present cultural link shows the learner’s own quote under "Your link to the francophone world"', () => {
    render(<FeedbackView level="SL" feedback={response()} />);
    expect(screen.getByText(CULTURAL_LINK_HEADING)).toBeTruthy();
    expect(screen.getByTestId('cultural-link-quote').textContent).toBe(QUOTE);
    expect(screen.queryByTestId('cultural-link-absent')).toBeNull();
  });

  it('an absent link explains the guide’s rule in plain words, with no number', () => {
    render(<FeedbackView level="SL" feedback={response({ cultural_link: { present: false, quote: null } })} />);
    const note = screen.getByTestId('cultural-link-absent');
    expect(note.textContent).toBe(NO_CULTURAL_LINK_COPY);
    expect(note.textContent).not.toMatch(/\d/);
    expect(screen.queryByTestId('cultural-link-quote')).toBeNull();
  });

  it('says nothing about a cultural link when B1 could not be judged and there is no link', () => {
    const r = response({ cultural_link: { present: false, quote: null } });
    r.criteria[1] = { criterion: 'B1', status: 'insufficient_evidence', band_key: null, evidence: [], next_step: '', part_scope: 'Part 1' };
    render(<FeedbackView level="SL" feedback={r} />);
    expect(screen.queryByTestId('cultural-link')).toBeNull();
  });

  it('the drill’s response (no cultural_link) renders exactly as before', () => {
    render(<FeedbackView level="SL" feedback={response({ cultural_link: undefined, criteria: [response().criteria[0]] })} />);
    expect(screen.getByTestId('part3-feedback')).toBeTruthy();
    expect(screen.queryByTestId('cultural-link')).toBeNull();
  });

  it('B1 at the lowest band says "presentation", not "discussion"', () => {
    const r = response();
    r.criteria[1] = { ...r.criteria[1], band_key: bandKey('oral', 'SL', 'B1', 0) };
    render(<FeedbackView level="SL" feedback={r} />);
    expect(screen.getByTestId('criterion-B1').textContent).toContain('Your presentation did not reach the first description for this criterion yet.');
    expect(BELOW_FIRST_PRESENTATION_COPY).not.toMatch(/discussion/);
  });

  it('the absent-link note admits it may be missing from the words rather than from the speech', () => {
    expect(NO_CULTURAL_LINK_COPY).toContain('This time we could not find a clear link to a francophone culture in your words.');
  });
});
