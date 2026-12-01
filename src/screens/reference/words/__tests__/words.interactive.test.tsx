// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { WordsHub } from '../WordsHub';
import { WordTopicView } from '../WordTopicView';

describe('Vocabulary Atlas interactive filters and mastery', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it('filters by gender and search query on a topic page and toggles Mark as known', () => {
    render(<WordTopicView slug="school-studies" />);

    const searchInput = screen.getByPlaceholderText(/Search in School & Studies/i);
    fireEvent.change(searchInput, { target: { value: 'timetable' } });

    expect(screen.getByText(/Word cards \(1\)/i)).toBeTruthy();
    expect(screen.getByText("l'emploi du temps")).toBeTruthy();

    const markBtn = screen.getByRole('button', { name: /Mark as known/i });
    fireEvent.click(markBtn);

    expect(screen.getByRole('button', { name: /^Known$/i, pressed: true })).toBeTruthy();
    expect(screen.getByText('Marked known')).toBeTruthy();
    const stored = JSON.parse(window.localStorage.getItem('frenchCoach_vocabAtlasKnown') ?? '[]') as string[];
    expect(stored).toContain('sch-emploi-du-temps');

    fireEvent.change(searchInput, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /^verb \(/i }));
    expect(screen.getByText(/Word cards \(4\)/i)).toBeTruthy();
  }, 15_000);

  it('reads optional localStorage Learn progress when present and falls back cleanly for guests', () => {
    const { unmount } = render(<WordTopicView slug="school-studies" />);
    expect(screen.getAllByText(/Guest \/ Not tracked yet/i).length).toBeGreaterThan(0);
    unmount();

    window.localStorage.setItem(
      'frenchCoach_topicMastery::guest',
      JSON.stringify({
        school: {
          topicKey: 'school',
          sessionsCompleted: 3,
          averageScore: 84,
          mastered: false,
        },
      }),
    );

    render(<WordTopicView slug="school-studies" />);
    expect(screen.getAllByText(/3 sessions · 84% avg/i).length).toBeGreaterThan(0);
  }, 15_000);

  it('searches across all 16 topics on the hub page', () => {
    render(<WordsHub />);

    const searchInput = screen.getByPlaceholderText(/Search French word, English meaning/i);
    fireEvent.change(searchInput, { target: { value: 'gare' } });

    expect(screen.getByText(/Matching words \(/i)).toBeTruthy();
    expect(screen.getByText('train station')).toBeTruthy();
  }, 15_000);
});
