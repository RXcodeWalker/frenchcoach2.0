// @vitest-environment jsdom
/**
 * 0520 conduct plan, Batch 1 repro (exam-conduct §4): in Exam Sim the topics
 * and the role-play card must not reach the candidate before preparation
 * starts. Fixed in Batch 3 (D4: no set picking in Exam Sim).
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { OFFLINE_FIXTURES } from '../../../data/exam/bank/fixtures';

vi.mock('../../../data/exam/bank/loader', () => ({
  // Never resolves: the screen stays on the bundled offline sets.
  listPublishedQuestionSetsWithRetry: () => new Promise(() => {}),
  getOfflineAuthoredSets: () => Object.values(OFFLINE_FIXTURES),
}));

import { ExamSelect } from '../ExamSelect';

afterEach(() => cleanup());

describe('ExamSelect — Exam Sim hides topics and the role-play card (Batch 3)', () => {
  it('Exam Sim (the default mode) shows no topic area, sub-topic or role-play title', () => {
    const { container } = render(<ExamSelect onSelect={vi.fn()} onAutoFallback={vi.fn()} />);
    const text = container.textContent ?? '';
    const set = OFFLINE_FIXTURES['original-practice-001'];
    expect(text).not.toContain(set.content.rolePlay.title);
    expect(text).not.toContain(set.content.topic1.subTopic);
    expect(text).not.toContain(set.content.topic2.subTopic);
    expect(text).not.toMatch(/Everyday Activities|Personal & Social Life|World Around Us|World of Work|International World/);
  });

  it('shows a locked card instead of Start Exam Sim when examLocked is set', () => {
    render(<ExamSelect onSelect={vi.fn()} onAutoFallback={vi.fn()} examLocked={{ done: 2, need: 5 }} />);
    expect(screen.getByTestId('exam-locked')).toBeTruthy();
    expect(screen.queryByText('Start Exam Sim')).toBeNull();
  });

  it('Exam Sim: "Start Exam Sim" calls onAutoFallback with coached:false', () => {
    const onAutoFallback = vi.fn();
    render(<ExamSelect onSelect={vi.fn()} onAutoFallback={onAutoFallback} />);
    fireEvent.click(screen.getByText('Start Exam Sim'));
    expect(onAutoFallback).toHaveBeenCalledWith(false);
  });

  it('initialMode="coached" (the coach’s /exam?mode=coached) opens with Coached Practice selected', () => {
    render(<ExamSelect onSelect={vi.fn()} onAutoFallback={vi.fn()} initialMode="coached" />);
    expect(screen.getByText('Coached Practice').closest('button')?.getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByText('Start Exam Sim')).toBeNull();
  });

  it('a homework mock stays Exam Sim even with initialMode="coached"', () => {
    render(<ExamSelect onSelect={vi.fn()} onAutoFallback={vi.fn()} initialMode="coached" homework={{ assignmentId: 'a', title: 'Mock', teacherName: 'T' }} />);
    expect(screen.getByText('Start Exam Sim')).toBeTruthy();
  });

  it('offers the Exam Hub only when it can open it, in either mode', () => {
    const { rerender } = render(<ExamSelect onSelect={vi.fn()} onAutoFallback={vi.fn()} />);
    expect(screen.queryByTestId('exam-hub-entry')).toBeNull();
    const onHub = vi.fn();
    rerender(<ExamSelect onSelect={vi.fn()} onAutoFallback={vi.fn()} onHub={onHub} />);
    fireEvent.click(screen.getByTestId('exam-hub-entry'));
    expect(onHub).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText('Coached Practice'));
    expect(screen.getByTestId('exam-hub-entry')).toBeTruthy();
  });

  it('Coached Practice still shows the full catalog (topics, sub-topics, role-play titles)', () => {
    render(<ExamSelect onSelect={vi.fn()} onAutoFallback={vi.fn()} />);
    fireEvent.click(screen.getByText('Coached Practice'));
    const set = OFFLINE_FIXTURES['original-practice-001'];
    expect(screen.getByText(set.content.rolePlay.title)).not.toBeNull();
  });
});
