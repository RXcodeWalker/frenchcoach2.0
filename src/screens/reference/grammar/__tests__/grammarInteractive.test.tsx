// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getGrammarPoint } from '../../../../data/reference/grammar';
import { GrammarHubScreen } from '../GrammarHubScreen';
import { GrammarQuiz } from '../GrammarQuiz';
import { GrammarSpeakingDrill } from '../GrammarSpeakingDrill';

vi.mock('../../../../services/tts/ttsService', () => ({
  TTS: {
    speak: vi.fn().mockResolvedValue(undefined),
    stop: vi.fn(),
  },
}));

afterEach(() => {
  cleanup();
});

describe('Grammar Academy interactive components', () => {
  it('filters grammar points on the hub by search query and CEFR level', () => {
    render(<GrammarHubScreen />);
    expect(screen.getByText(/Showing/i).textContent).toContain('120');
    expect(screen.getByRole('button', { name: 'B2' })).toBeTruthy();

    const search = screen.getByPlaceholderText(/Search tenses/i);
    fireEvent.change(search, { target: { value: 'subjunctive' } });
    fireEvent.click(screen.getByRole('button', { name: 'B1' }));
    expect(screen.getByText('Introduction to the present subjunctive')).toBeTruthy();
    expect(screen.queryByText('Definite articles: le, la, l’, les')).toBeNull();

    fireEvent.change(search, { target: { value: 'zzzz-nonexistent' } });
    expect(screen.getByText(/No grammar guides match/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByText('Definite articles: le, la, l’, les')).toBeTruthy();
  });

  it('checks typed and multiple-choice quiz answers with instant feedback and reset', () => {
    const point = getGrammarPoint('definite-articles')!;
    render(<GrammarQuiz questions={point.quiz} />);

    // Q1 is a fill-in question whose answer is "L'"
    const input = screen.getByLabelText('Answer for question 1');
    fireEvent.change(input, { target: { value: "L'" } });
    fireEvent.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByText('Correct!')).toBeTruthy();

    // Q2 is an MCQ whose correct option is index 2 ("J'aime le café.")
    fireEvent.click(screen.getByRole('button', { name: "J'aime le café." }));
    expect(screen.getAllByText('Correct!').length).toBe(2);
    expect(screen.getByText(/Score:/i).textContent).toContain('2/3');

    fireEvent.click(screen.getByRole('button', { name: 'Reset quiz' }));
    expect(screen.getByText(/Score:/i).textContent).toContain('0/3');
  });

  it('supports speaking drill model toggle, audio playback, and self-check items', () => {
    const point = getGrammarPoint('depuis-present')!;
    render(<GrammarSpeakingDrill drill={point.speakingDrill} />);

    expect(screen.getByText(point.speakingDrill.modelAnswerFr)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Hide model while speaking' }));
    expect(screen.queryByText(point.speakingDrill.modelAnswerFr)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Show model answer' }));
    expect(screen.getByText(point.speakingDrill.modelAnswerFr)).toBeTruthy();

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBeGreaterThanOrEqual(2);
    fireEvent.click(checkboxes[0]);
    expect(screen.getByText(/Self-check \(1\//)).toBeTruthy();
  });
});
