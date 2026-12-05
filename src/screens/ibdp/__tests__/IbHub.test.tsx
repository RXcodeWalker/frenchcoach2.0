// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../../../context/AppContext', async () => ({ useApp: (await import('../../../features/ibdp/__tests__/testStore')).useStoreApp }));
vi.mock('../../../components/TopContextBar', () => ({ TopContextBar: ({ title }: { title: string }) => <header>{title}</header> }));

import { IbHub } from '../IbHub';
import { loadReducer, resetStore } from '../../../features/ibdp/__tests__/testStore';

const view = () => render(<MemoryRouter><IbHub /></MemoryRouter>);
const profile = (series: 'may' | 'november', year: number, level: 'SL' | 'HL' = 'SL') => ({ level, session: { series, year } });

beforeAll(loadReducer);
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 3)); resetStore({ examProgramme: 'ibdp' }); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('IbHub', () => {
  it('asks for a level and session when none is set', () => {
    view();
    expect(screen.getByTestId('ibdp-session')).toBeTruthy();
    expect(screen.queryByTestId('ib-ready')).toBeNull();
    expect(screen.queryByTestId('ibdp-not-covered')).toBeNull();
  });

  it('a May 2028 session is ready: Part 3 card, more-modes line, level and session shown', () => {
    resetStore({ examProgramme: 'ibdp', ibdpProfile: profile('may', 2028, 'HL') });
    view();
    expect(screen.getByRole('heading', { name: /French B HL · May 2028/ })).toBeTruthy();
    const card = screen.getByTestId('ib-part3-card');
    expect(card.textContent).toContain('Oral Part 3 — general discussion');
    expect(card.textContent).toContain('5–6 minutes');
    expect(card.getAttribute('href')).toBe('/ib/part3');
    expect(screen.getByTestId('ib-oral-card').getAttribute('href')).toBe('/ib/oral');
    expect(screen.getByTestId('ib-oral-card').textContent).toMatch(/Individual oral \(HL\)/);
    expect(screen.getByTestId('ib-oral-card').textContent).not.toMatch(/Not available/i);
    expect(screen.getByTestId('ib-writing-card').getAttribute('href')).toBe('/ib/writing');
    expect(screen.getByTestId('ib-writing-card').textContent).toMatch(/Paper 1 writing studio/);
    expect(screen.getByTestId('ib-writing-card').textContent).toContain('90-minute');
    expect(screen.getByTestId('ib-listening-card').getAttribute('href')).toBe('/ib/listening');
    expect(screen.getByTestId('ib-listening-card').textContent).toMatch(/Listening \(Paper 2\)/);
    expect(screen.getByTestId('ib-listening-card').textContent).not.toMatch(/official/i);
    expect(screen.getByTestId('ib-more-coming').textContent).toBe('More practice modes are coming.');
    expect(screen.queryByTestId('ibdp-not-covered')).toBeNull();
  });

  it('a May 2029 session is told its new guide is not covered, with a way to change session', () => {
    resetStore({ examProgramme: 'ibdp', ibdpProfile: profile('may', 2029) });
    view();
    expect(screen.getByTestId('ibdp-not-covered').textContent).toBe("Exams from May 2029 follow the IB's revised Language B guide, which is not covered here yet, so there is nothing to practise against for that session. Only change the session if you chose the wrong one.");
    expect(screen.queryByTestId('ib-ready')).toBeNull();
    expect(screen.getByTestId('ibdp-session')).toBeTruthy();
  });

  it('a saved session that has passed is said so, with the picker and no ready section', () => {
    resetStore({ examProgramme: 'ibdp', ibdpProfile: profile('may', 2026) });
    view();
    expect(screen.getByTestId('ibdp-session-passed').textContent).toBe('Your saved session, May 2026, has passed. Choose the session you will sit next.');
    expect(screen.queryByTestId('ib-ready')).toBeNull();
    expect(screen.queryByTestId('ibdp-not-covered')).toBeNull();
    expect(screen.getByTestId('ibdp-session')).toBeTruthy();
  });

  it('carries the non-affiliation line and never claims an official IB product or a grade', () => {
    resetStore({ examProgramme: 'ibdp', ibdpProfile: profile('november', 2028) });
    const { container } = view();
    expect(screen.getByTestId('ib-disclaimer').textContent).toBe('Not affiliated with or endorsed by the International Baccalaureate.');
    expect(container.textContent).not.toMatch(/official IB|predicted|your grade/i);
  });
});
