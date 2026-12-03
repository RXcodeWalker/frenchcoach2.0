// @vitest-environment jsdom
// The IB Diploma French B route out of the exam-goal wizard.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Onboarding } from '../Onboarding';
import { SideRail } from '../../components/Navigation';

vi.mock('../../context/AppContext', async () => ({ useApp: (await import('../../features/ibdp/__tests__/testStore')).useStoreApp }));
const setActiveGoal = vi.fn(() => ({}));
vi.mock('../../services/coach/coachProfileService', () => ({
  getCoachProfile: () => ({ onboardingComplete: false, goals: [], activeGoalId: null }),
  setActiveGoal: (...args: unknown[]) => setActiveGoal(...(args as [])),
  setExamDate: vi.fn(),
  getActiveGoal: () => null,
  updateCoachProfile: vi.fn(),
}));
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('../../features/contact/ContactDialog', () => ({ ContactDialog: () => null }));
vi.mock('../../services/coach/decisionEngine', () => ({ invalidateDailyPlan: vi.fn() }));

import { loadReducer, resetStore, dispatchLog, getStoreState } from '../../features/ibdp/__tests__/testStore';

function Probe() { const l = useLocation(); return <span data-testid="location">{l.pathname}</span>; }
const view = (search = '') =>
  render(
    <MemoryRouter initialEntries={[`/onboarding${search}`]}>
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*" element={<Probe />} />
      </Routes>
    </MemoryRouter>,
  );

beforeAll(loadReducer);
beforeEach(() => { localStorage.clear(); vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 3)); resetStore(); setActiveGoal.mockClear(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('Onboarding — IB Diploma French B', () => {
  it('picks the programme, level and session, then lands on /ib with the choice saved', async () => {
    view();
    fireEvent.click(screen.getByTestId('onboarding-ib'));
    await screen.findByTestId('onboarding-ib-step');
    const cont = screen.getByTestId('onboarding-ib-continue') as HTMLButtonElement;
    expect(cont.disabled).toBe(true);
    fireEvent.click(screen.getByTestId('ibdp-level-HL'));
    fireEvent.change(screen.getByTestId('ibdp-session'), { target: { value: 'november-2028' } });
    expect((screen.getByTestId('onboarding-ib-continue') as HTMLButtonElement).disabled).toBe(false);
    fireEvent.click(screen.getByTestId('onboarding-ib-continue'));
    expect(dispatchLog).toContainEqual({ type: 'SET_EXAM_PROGRAMME', programme: 'ibdp' });
    expect(getStoreState().examProgramme).toBe('ibdp');
    expect(dispatchLog).toContainEqual({ type: 'SET_IBDP_PROFILE', profile: { level: 'HL', session: { series: 'november', year: 2028 } } });
    expect(setActiveGoal).toHaveBeenCalledWith('general_speaking', undefined);
    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/ib'));
  });

  it('a not-covered session shows the notice but can still be saved', async () => {
    view();
    fireEvent.click(screen.getByTestId('onboarding-ib'));
    await screen.findByTestId('onboarding-ib-step');
    fireEvent.click(screen.getByTestId('ibdp-level-SL'));
    fireEvent.change(screen.getByTestId('ibdp-session'), { target: { value: 'may-2029' } });
    expect(screen.getByTestId('ibdp-not-covered')).toBeTruthy();
    expect((screen.getByTestId('onboarding-ib-continue') as HTMLButtonElement).disabled).toBe(false);
  });

  it('Back returns to the Cambridge list and resets the programme', async () => {
    view();
    fireEvent.click(screen.getByTestId('onboarding-ib'));
    await screen.findByTestId('onboarding-ib-step');
    fireEvent.click(screen.getByText('Back'));
    expect(dispatchLog.some((a) => (a as { type: string }).type === 'SET_EXAM_PROGRAMME')).toBe(false);
    expect(await screen.findByText('What are you studying for?')).toBeTruthy();
  });

  it('tapping the IB button saves nothing until Continue', async () => {
    view();
    fireEvent.click(screen.getByTestId('onboarding-ib'));
    await screen.findByTestId('onboarding-ib-step');
    expect(dispatchLog).toEqual([]);
    expect(getStoreState().examProgramme).toBe('igcse0520');
  });

  it('a stale IB choice is reset when the learner completes Cambridge setup, and the Exam tab is Exam', async () => {
    resetStore({ examProgramme: 'ibdp' });
    render(
      <MemoryRouter initialEntries={['/onboarding']}>
        <SideRail />
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="*" element={<Probe />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getAllByText('IB French B').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByText('Skip for now'));
    await waitFor(() => expect(screen.getByTestId('location').textContent).toMatch(/^\/onboarding\/ready/));
    expect(getStoreState().examProgramme).toBe('igcse0520');
    expect(screen.getAllByText('Exam').length).toBeGreaterThan(0);
    expect(screen.queryByText('IB French B')).toBeNull();
  });

  it('is not offered when editing goals from Profile', () => {
    view('?from=profile');
    expect(screen.queryByTestId('onboarding-ib')).toBeNull();
  });
});
