/**
 * Guide editions keyed by exam session (ADR 0019 rule 4, spec `ibdp §2`): a learner is placed by
 * the session they sit, and a 2029+ candidate never silently gets 2020 rubric data.
 */
import { describe, expect, it } from 'vitest';
import { GUIDE_EDITIONS, compareSessions, editionForSession, sourcedEditionForSession } from '../index';

describe('guide editions', () => {
  it('orders May before November and years before series', () => {
    expect(compareSessions({ series: 'may', year: 2028 }, { series: 'november', year: 2028 })).toBeLessThan(0);
    expect(compareSessions({ series: 'november', year: 2027 }, { series: 'may', year: 2028 })).toBeLessThan(0);
    expect(compareSessions({ series: 'may', year: 2028 }, { series: 'may', year: 2028 })).toBe(0);
  });

  it('places 2020–2028 sessions on LB2020', () => {
    expect(editionForSession({ series: 'may', year: 2020 })).toBe('LB2020');
    expect(editionForSession({ series: 'may', year: 2027 })).toBe('LB2020');
    expect(editionForSession({ series: 'november', year: 2028 })).toBe('LB2020');
  });

  it('places May 2029 onward on LB2029, which is announced but not sourced', () => {
    expect(editionForSession({ series: 'may', year: 2029 })).toBe('LB2029');
    expect(editionForSession({ series: 'november', year: 2031 })).toBe('LB2029');
    expect(GUIDE_EDITIONS.find((e) => e.id === 'LB2029')?.status).toBe('announced');
  });

  it('serves rubric data only for a sourced edition — no silent fallback from 2029 to 2020', () => {
    expect(sourcedEditionForSession({ series: 'may', year: 2028 })).toBe('LB2020');
    expect(sourcedEditionForSession({ series: 'may', year: 2029 })).toBeNull();
  });

  it('has no edition before May 2020 (the previous guide is out of scope)', () => {
    expect(editionForSession({ series: 'november', year: 2019 })).toBeNull();
  });

  it('editions do not overlap and leave no gap', () => {
    const [lb2020, lb2029] = GUIDE_EDITIONS;
    expect(lb2020.lastAssessment).toEqual({ series: 'november', year: 2028 });
    expect(lb2029.firstAssessment).toEqual({ series: 'may', year: 2029 });
  });
});
