// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getMindMapTopic } from '../../../../data/reference/mindMaps';
import { MindMapTopicScreen } from '../MindMapTopicScreen';
import { MindMapsHubScreen } from '../MindMapsHubScreen';

const speakMock = vi.fn().mockResolvedValue(undefined);
const stopMock = vi.fn();

vi.mock('../../../../services/tts/ttsService', () => ({
  TTS: {
    speak: (...args: unknown[]) => speakMock(...args),
    stop: (...args: unknown[]) => stopMock(...args),
  },
}));

beforeEach(() => {
  speakMock.mockClear();
  stopMock.mockClear();
});

afterEach(() => {
  cleanup();
});

describe('French Topic Mind Maps interactive UI', () => {
  it('filters topics on the hub by search query (accent-insensitive) and CEFR level', () => {
    render(<MindMapsHubScreen />);
    expect(screen.getByText(/Showing/i).textContent).toContain('12');

    const search = screen.getByPlaceholderText(/Search topics or French words/i);
    fireEvent.change(search, { target: { value: 'ecole' } });
    fireEvent.click(screen.getByRole('button', { name: 'A2' }));

    expect(screen.getByText('School and Studies')).toBeTruthy();
    expect(screen.queryByText('Family and Relationships')).toBeNull();

    fireEvent.change(search, { target: { value: 'zzzz-unknown' } });
    expect(screen.getByText(/No topic mind maps match/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByText('Family and Relationships')).toBeTruthy();
  });

  it('speaks node French via TTS.speak and updates the inspector when clicking an SVG node', () => {
    const topic = getMindMapTopic('family-and-relationships')!;
    const targetVerb = topic.branches.verbs[0];
    render(<MindMapTopicScreen slug="family-and-relationships" />);

    const svgNodeButton = screen.getByRole('button', {
      name: new RegExp(`${targetVerb.fr} — ${targetVerb.en}`, 'i'),
    });
    fireEvent.click(svgNodeButton);

    expect(speakMock).toHaveBeenCalledWith(targetVerb.fr, { rate: 0.9 });
    // Appears in both the inspector panel and the accessible branch card list
    expect(screen.getAllByText(targetVerb.exampleFr!).length).toBe(2);
    expect(screen.getByText(/Node 7 of 23/i)).toBeTruthy();

    // Keyboard activation (Enter) on another SVG node also updates inspector & speaks
    const targetAdj = topic.branches.adjectives[0];
    const svgAdjButton = screen.getByRole('button', {
      name: new RegExp(`${targetAdj.fr} — ${targetAdj.en}`, 'i'),
    });
    fireEvent.keyDown(svgAdjButton, { key: 'Enter' });
    expect(speakMock).toHaveBeenCalledWith(targetAdj.fr, { rate: 0.9 });
    expect(screen.getByText(/Node 13 of 23/i)).toBeTruthy();
  });

  it('filters branches and supports the Build a sentence studio', () => {
    render(<MindMapTopicScreen slug="food-and-eating-out" />);

    fireEvent.click(screen.getByRole('button', { name: /Verbes \(6\)/i }));
    expect(screen.queryByRole('heading', { name: /Noms · Nouns/i })).toBeNull();
    expect(screen.getByRole('heading', { name: /Verbes · Verbs/i })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /All 4 branches/i }));
    expect(screen.getByRole('heading', { name: /Noms · Nouns/i })).toBeTruthy();

    const textarea = screen.getByLabelText(/Write your own French sentence/i);
    fireEvent.change(textarea, { target: { value: 'Je raffole des légumes frais.' } });
    fireEvent.click(screen.getByRole('button', { name: /Listen in French: Je raffole des légumes frais\./i }));
    expect(speakMock).toHaveBeenCalledWith('Je raffole des légumes frais.', { rate: 0.9 });

    fireEvent.click(screen.getByRole('button', { name: 'Hide sample answer' }));
    expect(screen.getByRole('button', { name: 'Show sample answer' })).toBeTruthy();
  });
});
