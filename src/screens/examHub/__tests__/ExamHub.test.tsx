// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { allChecklistItems } from '../../../features/examHub/hubContent';
import { STORAGE_KEYS, storageGet, storageSet } from '../../../services/persistence/storage';

const trackMock = vi.hoisted(() => vi.fn());

vi.mock('../../../components/TopContextBar', () => ({
  TopContextBar: ({ title, onBack }: { title: string; onBack?: () => void }) => (
    <header>
      {title}
      <button onClick={onBack}>bar-back</button>
    </header>
  ),
}));
vi.mock('../../../components/layout/shellChrome', () => ({ useShowNavRail: () => {} }));
vi.mock('../../../services/telemetry/telemetryService', () => ({ track: trackMock }));

import { ExamHub } from '../ExamHub';
import { getCoachProfile } from '../../../services/coach/coachProfileService';

function day(offset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function setProfile(extra: Record<string, unknown>) {
  storageSet(STORAGE_KEYS.coachProfile, {
    ...getCoachProfile(),
    goals: [{ id: 'g1', type: 'igcse', label: 'IGCSE', weeklyMinutes: 20, createdAt: new Date().toISOString(), active: true }],
    activeGoalId: 'g1',
    ...extra,
  });
}

beforeEach(() => {
  localStorage.clear();
  trackMock.mockReset();
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (q: string) => ({ matches: q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }),
  });
});
afterEach(cleanup);

function renderHub() {
  render(
    <MemoryRouter initialEntries={['/exam/hub']}>
      <Routes>
        <Route path="/exam/hub" element={<ExamHub />} />
        <Route path="/exam" element={<p>Exam chooser</p>} />
        <Route path="/exam/guide" element={<p>Exam guide</p>} />
        <Route path="/plan" element={<p>My Plan screen</p>} />
        <Route path="/onboarding" element={<p>Goals screen</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ExamHub', () => {
  it('shows all five parts: countdown, syllabus explorer, the day, the rules and the checklist', () => {
    renderHub();
    expect(screen.getByTestId('hub-countdown')).toBeTruthy();
    expect(screen.getByTestId('hub-section-syllabus')).toBeTruthy();
    expect(screen.getByTestId('hub-section-day')).toBeTruthy();
    expect(screen.getByTestId('hub-section-rules')).toBeTruthy();
    expect(screen.getByTestId('hub-section-checklist')).toBeTruthy();
    expect(screen.getByTestId('hub-sources').textContent).toMatch(/syllabus/);
  });

  it('reports one visit with whether there is a date and the cycle, and nothing else', () => {
    setProfile({ examDate: day(40) });
    renderHub();
    expect(trackMock).toHaveBeenCalledTimes(1);
    expect(trackMock).toHaveBeenCalledWith({ name: 'exam_hub_opened', props: { has_date: true, cycle: '2025-2027' } });
  });

  it('goes back to the exam chooser', () => {
    renderHub();
    fireEvent.click(screen.getByText('bar-back'));
    expect(screen.getByText('Exam chooser')).toBeTruthy();
  });

  describe('countdown', () => {
    it('without a date it asks for one and saves it to the coach profile', () => {
      setProfile({});
      renderHub();
      expect(screen.getByTestId('hub-countdown-empty')).toBeTruthy();
      const save = screen.getByTestId('hub-date-save') as HTMLButtonElement;
      expect(save.disabled).toBe(true);
      const target = day(30);
      fireEvent.change(screen.getByTestId('hub-date-input'), { target: { value: target } });
      expect(save.disabled).toBe(false);
      fireEvent.click(save);
      expect(getCoachProfile().examDate).toBe(target);
      expect(screen.getByTestId('hub-days-left').textContent).toBe('30');
      expect(screen.getByTestId('hub-stage-now').textContent).toBe('You are in: Sharpen');
    });

    it('refuses a day that has already gone', () => {
      renderHub();
      fireEvent.change(screen.getByTestId('hub-date-input'), { target: { value: day(-1) } });
      expect((screen.getByTestId('hub-date-save') as HTMLButtonElement).disabled).toBe(true);
      expect(screen.getByText('Pick today or a day to come.')).toBeTruthy();
    });

    it('counts the days to a stored date and names the coach’s stage and the next one', () => {
      setProfile({ examDate: day(100) });
      renderHub();
      expect(screen.getByTestId('hub-days-left').textContent).toBe('100');
      expect(screen.getByTestId('hub-stage-now').textContent).toBe('You are in: Build');
      expect(screen.getByTestId('hub-next-stage').textContent).toMatch(/^Next: Sharpen from /);
    });

    it('says "Today" on exam day, in the final stage track', () => {
      setProfile({ examDate: day(0) });
      renderHub();
      expect(screen.getByTestId('hub-days-left').textContent).toBe('Today');
      expect(screen.getByTestId('hub-stage-now').textContent).toBe('You are in: Exam day');
    });

    it('a date that has passed asks for a new one', () => {
      setProfile({ examDate: day(-5) });
      renderHub();
      expect(screen.getByText('Your exam date has passed')).toBeTruthy();
      expect(screen.queryByTestId('hub-days-left')).toBeNull();
      expect(screen.getByTestId('hub-date-input')).toBeTruthy();
    });

    it('removing the date clears it from the coach profile', () => {
      setProfile({ examDate: day(20) });
      renderHub();
      fireEvent.click(screen.getByTestId('hub-date-clear'));
      expect(getCoachProfile().examDate).toBeUndefined();
      expect(screen.getByTestId('hub-countdown-empty')).toBeTruthy();
    });

    it('opens My Plan', () => {
      setProfile({ examDate: day(20) });
      renderHub();
      fireEvent.click(screen.getByTestId('hub-open-plan'));
      expect(screen.getByText('My Plan screen')).toBeTruthy();
    });

    it('says so when the learner’s goal is not an exam, and offers to update it', () => {
      storageSet(STORAGE_KEYS.coachProfile, {
        ...getCoachProfile(),
        goals: [{ id: 'g1', type: 'general_speaking', label: 'x', weeklyMinutes: 20, createdAt: new Date().toISOString(), active: true }],
        activeGoalId: 'g1',
        examDate: day(20),
      });
      renderHub();
      expect(screen.getByTestId('hub-unplanned-note')).toBeTruthy();
      fireEvent.click(screen.getByText('Update goals'));
      expect(screen.getByText('Goals screen')).toBeTruthy();
    });
  });

  describe('syllabus cycle', () => {
    it('follows the exam year', () => {
      const y = new Date().getFullYear() + 2;
      setProfile({ examDate: `${Math.max(y, 2028)}-06-01` });
      renderHub();
      expect(screen.getByTestId('hub-cycle-note').textContent).toMatch(/2028–2030 syllabus/);
      // 2028 changes: notes allowed in preparation, Paper 2 out of 40
      fireEvent.click(screen.getByTestId('hub-rules-before'));
      expect(screen.getByTestId('hub-rule-notes').textContent).toMatch(/allowed in preparation/);
    });

    it('can be flipped by hand, and a new date takes the page back to its own year', () => {
      setProfile({ examDate: '2027-06-01' });
      renderHub();
      fireEvent.click(screen.getByTestId('hub-rules-before'));
      expect(screen.getByTestId('hub-rule-notes').textContent).toMatch(/No notes in preparation/);
      fireEvent.click(screen.getByText('2028–2030'));
      expect(screen.getByTestId('hub-rule-notes').textContent).toMatch(/allowed in preparation/);
    });
  });

  describe('syllabus explorer', () => {
    it('opens on Paper 3 and shows its marks from the rubric', () => {
      renderHub();
      const detail = screen.getByTestId('hub-paper-detail-p3');
      expect(detail.textContent).toMatch(/Role play/);
      expect(detail.textContent).toMatch(/Communication/);
      expect(detail.textContent).toMatch(/Quality of Language/);
      expect(detail.textContent).toMatch(/40 marks/);
    });

    it('shows Paper 2 as 45 marks in 2025–2027 and 40 in 2028–2030', () => {
      renderHub();
      fireEvent.click(screen.getByTestId('hub-paper-p2'));
      expect(screen.getByTestId('hub-paper-detail-p2').textContent).toMatch(/45 marks/);
      fireEvent.click(screen.getByText('2028–2030'));
      fireEvent.click(screen.getByTestId('hub-paper-p2'));
      expect(screen.getByTestId('hub-paper-detail-p2').textContent).toMatch(/40 marks/);
    });

    it('lists each topic area with its sub-topics and which conversation it can be', () => {
      renderHub();
      fireEvent.click(screen.getByRole('tab', { name: 'Topics' }));
      expect(screen.getByTestId('hub-area-detail-A').textContent).toMatch(/Food and drink/);
      fireEvent.click(screen.getByTestId('hub-area-D'));
      const d = screen.getByTestId('hub-area-detail-D');
      expect(d.textContent).toMatch(/Education/);
      expect(d.textContent).toMatch(/Work/);
      expect(d.textContent).toMatch(/conversation 2/);
    });

    it('the language tab teaches each tense with a French example', () => {
      renderHub();
      fireEvent.click(screen.getByRole('tab', { name: 'Language' }));
      fireEvent.click(screen.getByTestId('hub-tense-conditional'));
      expect(screen.getByTestId('hub-tense-detail').textContent).toMatch(/je jouerais/);
    });

    it('the speaking tab lists the five objectives', () => {
      renderHub();
      fireEvent.click(screen.getByRole('tab', { name: 'Speaking skills' }));
      for (const id of ['S1', 'S2', 'S3', 'S4', 'S5']) expect(screen.getByText(id)).toBeTruthy();
    });
  });

  describe('the day', () => {
    it('lays out the test in order, with only the assessed parts marked', () => {
      renderHub();
      const steps = within(screen.getByTestId('hub-day-steps')).getAllByTestId(/^hub-day-/);
      expect(steps).toHaveLength(7);
      expect(screen.getByTestId('hub-day-rolePlay').textContent).toMatch(/Marked/);
      expect(screen.getByTestId('hub-day-greeting').textContent).toMatch(/Not marked/);
      expect(screen.getByTestId('hub-day-topic1').textContent).toMatch(/Area A or B/);
      expect(screen.getByTestId('hub-day-topic2').textContent).toMatch(/Area C, D or E/);
    });
  });

  describe('rules', () => {
    it('switches between the four groups', () => {
      renderHub();
      expect(screen.getByTestId('hub-rule-topics-secret')).toBeTruthy();
      fireEvent.click(screen.getByTestId('hub-rules-examiner'));
      expect(screen.getByTestId('hub-rule-q3-5').textContent).toMatch(/alternative/);
      fireEvent.click(screen.getByTestId('hub-rules-after'));
      expect(screen.getByTestId('hub-rule-marking').textContent).toMatch(/The total is 40\./);
    });
  });

  describe('checklist', () => {
    it('ticks by hand, keeps the ticks, and clears them', () => {
      renderHub();
      const total = allChecklistItems('2025-2027').length;
      expect(screen.getByTestId('hub-checklist-count').textContent).toBe(`0 of ${total} done`);
      fireEvent.click(screen.getByTestId('hub-tick-window'));
      expect(screen.getByTestId('hub-tick-window').getAttribute('aria-checked')).toBe('true');
      expect(screen.getByTestId('hub-checklist-count').textContent).toBe(`1 of ${total} done`);
      expect(storageGet<Record<string, boolean>>(STORAGE_KEYS.examHubChecklist, {})).toEqual({ window: true });

      cleanup();
      renderHub();
      expect(screen.getByTestId('hub-tick-window').getAttribute('aria-checked')).toBe('true');

      fireEvent.click(screen.getByTestId('hub-tick-window'));
      expect(screen.getByTestId('hub-tick-window').getAttribute('aria-checked')).toBe('false');

      fireEvent.click(screen.getByTestId('hub-tick-entry'));
      fireEvent.click(screen.getByTestId('hub-checklist-clear'));
      expect(screen.getByTestId('hub-checklist-count').textContent).toBe(`0 of ${total} done`);
    });

    it('ticks the items the app can see, and not by hand', () => {
      setProfile({ examDate: day(50) });
      storageSet(STORAGE_KEYS.examGuideSeen, true);
      renderHub();
      expect(screen.getByTestId('hub-tick-date').getAttribute('aria-checked')).toBe('true');
      expect(screen.getByTestId('hub-tick-guide').getAttribute('aria-checked')).toBe('true');
      expect((screen.getByTestId('hub-tick-guide') as HTMLButtonElement).disabled).toBe(true);
      expect(screen.getByTestId('hub-tick-examSim').getAttribute('aria-checked')).toBe('false');
    });

    it('the exam-date item ticks itself when the countdown saves a date', () => {
      renderHub();
      expect(screen.getByTestId('hub-tick-date').getAttribute('aria-checked')).toBe('false');
      fireEvent.change(screen.getByTestId('hub-date-input'), { target: { value: day(60) } });
      fireEvent.click(screen.getByTestId('hub-date-save'));
      expect(screen.getByTestId('hub-tick-date').getAttribute('aria-checked')).toBe('true');
    });

    it('sends the learner to the guide from its item', () => {
      renderHub();
      const item = screen.getByTestId('hub-check-guide');
      fireEvent.click(within(item).getByText('Open the guide'));
      expect(screen.getByText('Exam guide')).toBeTruthy();
    });
  });
});
