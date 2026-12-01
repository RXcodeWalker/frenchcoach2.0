/**
 * ADR 0018 rule 1: Melody Mirror's display shape is points and neutral flags
 * only. Adding a field (a "match %", a distance, a score) fails here.
 */
import { describe, expect, it } from 'vitest';
import { analyseVoice, buildMelody } from '../buildMelody';
import { FS, VOWELS, synthUtterance } from '../../dsp/__tests__/synth';

describe('MelodyView shape', () => {
  it('has exactly native, learner, alignment and learnerVoice, and points have only x and y', () => {
    const say = (shift: number) =>
      Float32Array.from(
        synthUtterance(
          [{ durS: 0.2, formants: [], silent: true }, { durS: 0.4, formants: [...VOWELS.a] }, { durS: 0.4, formants: [...VOWELS.i] }, { durS: 0.2, formants: [], silent: true }],
          (t) => (120 + 40 * t) * 2 ** (shift / 12),
        ),
      );
    const view = buildMelody(analyseVoice(say(5), FS), analyseVoice(say(0), FS))!;
    expect(Object.keys(view).sort()).toEqual(['alignment', 'learner', 'learnerVoice', 'native']);
    for (const p of [...view.native.flat(), ...view.learner.flat()]) expect(Object.keys(p).sort()).toEqual(['x', 'y']);
    expect(['matched', 'rough', 'none']).toContain(view.alignment);
    expect(['clear', 'unclear', 'none']).toContain(view.learnerVoice);
  });
});
