// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { getPhonemeBySlug } from '../../../../data/reference/pronunciation';
import { TTS } from '../../../../services/tts/ttsService';
import { EarCheck } from '../EarCheck';
import { SpeakButton } from '../SpeakButton';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('EarCheck & SpeakButton interactive behaviour', () => {
  it('plays mystery word audio and scores right/wrong answers with explanation', () => {
    const phoneme = getPhonemeBySlug('y')!;
    const isSupportedSpy = vi.spyOn(TTS, 'isSupported').mockReturnValue(true);
    const speakSpy = vi.spyOn(TTS, 'speak').mockResolvedValue();

    render(<EarCheck ipa={phoneme.ipa} items={phoneme.earCheck} />);

    expect(screen.getByText(/Question 1 of 2 · Score 0\/2/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Play mystery word/i }));
    expect(isSupportedSpy).toHaveBeenCalled();
    expect(speakSpy).toHaveBeenCalledWith(phoneme.earCheck[0].promptWord, { rate: 0.88 });

    // Choose option A (correct for item 0: "tu" /y/)
    fireEvent.click(screen.getByRole('button', { name: /Target \/y\//i }));
    expect(screen.getByRole('status').textContent).toContain('Spot on');
    expect(screen.getByText(/Question 1 of 2 · Score 1\/2/)).toBeTruthy();

    // Advance to question 2 and pick the wrong option
    fireEvent.click(screen.getByRole('button', { name: /Next question/i }));
    expect(screen.getByText(/Question 2 of 2 · Score 1\/2/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Target \/y\//i }));
    expect(screen.getByRole('status').textContent).toContain('Not quite');
    expect(screen.getByText(phoneme.earCheck[1].explanation)).toBeTruthy();

    // Reset works
    fireEvent.click(screen.getByRole('button', { name: /Try ear check again/i }));
    expect(screen.getByText(/Question 1 of 2 · Score 0\/2/)).toBeTruthy();
  });

  it('SpeakButton invokes TTS.speak with requested rate and falls back safely when unsupported', () => {
    const speakSpy = vi.spyOn(TTS, 'speak').mockResolvedValue();
    vi.spyOn(TTS, 'isSupported').mockReturnValueOnce(false).mockReturnValueOnce(true);

    render(<SpeakButton text="bonjour" label="Listen" rate={0.62} />);
    const btn = screen.getByRole('button', { name: /Listen: bonjour/i });

    fireEvent.click(btn);
    expect(speakSpy).not.toHaveBeenCalled();

    fireEvent.click(btn);
    expect(speakSpy).toHaveBeenCalledWith('bonjour', { rate: 0.62 });
  });
});
