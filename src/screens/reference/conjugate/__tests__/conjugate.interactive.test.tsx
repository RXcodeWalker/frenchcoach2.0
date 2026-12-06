// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { getVerbBySlug } from '../../../../data/reference/conjugate';
import { TTS } from '../../../../services/tts/ttsService';
import { ConjugateHub } from '../ConjugateHub';
import { VerbMiniDrill } from '../VerbMiniDrill';
import { AudioButton } from '../AudioButton';

describe('Conjugator interactive behaviour', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('filters verbs by accent-insensitive search query and category/auxiliary pills on the hub', () => {
    render(<ConjugateHub />);
    const input = screen.getByLabelText(/Search French verbs/i);

    fireEvent.change(input, { target: { value: 'connaitre' } });
    // "connaitre" also matches reconnaître and its kin, so the count is not fixed at 1.
    expect(screen.getByText(/^Matching verbs \(\d+\)$/)).toBeTruthy();
    expect(screen.getByText('connaître')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    fireEvent.click(screen.getByRole('button', { name: 'aux: être' }));
    expect(screen.getByText(/Matching verbs/)).toBeTruthy();
    expect(screen.getByText('aller')).toBeTruthy();
    expect(screen.queryByText('parler')).toBeNull();
  });

  it('runs the interactive 5-question VerbMiniDrill with instant feedback and scoring', () => {
    const etre = getVerbBySlug('etre')!;
    render(<VerbMiniDrill verb={etre} />);

    expect(screen.getByText(/Question 1 of 5/)).toBeTruthy();
    // Question 1 is present 1st person singular of être -> "suis"
    fireEvent.click(screen.getByRole('button', { name: 'suis' }));
    expect(screen.getByText('Correct!')).toBeTruthy();
    expect(screen.getByText('Score: 1/5')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/Question 2 of 5/)).toBeTruthy();
  });

  it('invokes TTS.speak when AudioButton is clicked in browser', () => {
    const isSupportedSpy = vi.spyOn(TTS, 'isSupported').mockReturnValue(true);
    const speakSpy = vi.spyOn(TTS, 'speak').mockResolvedValue(undefined);

    render(<AudioButton text="je suis" ariaLabel="Listen to je suis" />);
    fireEvent.click(screen.getByRole('button', { name: 'Listen to je suis' }));

    expect(isSupportedSpy).toHaveBeenCalled();
    expect(speakSpy).toHaveBeenCalledWith('je suis', { rate: 0.9 });
  });
});
