import { describe, expect, it } from 'vitest';
import { guessNounGender } from '../guessGender';

describe('guessNounGender', () => {
  it('suggests feminine for -tion', () => {
    expect(guessNounGender('question').guess).toBe('feminine');
  });
  it('suggests masculine for -ment', () => {
    expect(guessNounGender('gouvernement').guess).toBe('masculine');
  });
  it('does not claim certainty in copy', () => {
    const r = guessNounGender('liberté');
    expect(r.reason.toLowerCase()).toMatch(/many/);
  });
});