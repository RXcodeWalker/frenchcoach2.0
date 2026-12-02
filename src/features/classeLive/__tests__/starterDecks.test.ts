import { describe, expect, it } from 'vitest';
import { STARTER_DECKS } from '../starterDecks';
import { deckProblems, LIMITS } from '../validate';
import { liveNorm } from '../norm';

/** Every ready-made deck must pass the server's own checks (_live_questions_valid). */
describe('Classe Live ready-made decks', () => {
  it('has topic and grammar decks with unique, permanent ids', () => {
    const ids = STARTER_DECKS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(STARTER_DECKS.filter((d) => d.group === 'topics').length).toBeGreaterThanOrEqual(10);
    expect(STARTER_DECKS.filter((d) => d.group === 'grammar').length).toBeGreaterThanOrEqual(10);
  });

  it.each(STARTER_DECKS.map((d) => [d.id, d] as const))('%s is valid', (_id, deck) => {
    expect(deck.title.length).toBeLessThanOrEqual(LIMITS.title);
    // A deck may hold more than one game's worth; a game takes at most LIMITS.questions.
    expect(deckProblems(deck.questions.slice(0, LIMITS.questions))).toEqual([]);
  });

  it('topic decks mix tap and say-it questions and spread the right answer across positions', () => {
    for (const deck of STARTER_DECKS.filter((d) => d.group === 'topics')) {
      const kinds = new Set(deck.questions.map((q) => q.kind));
      expect(kinds, deck.id).toEqual(new Set(['choice', 'say']));
      const positions = new Set(deck.questions.flatMap((q) => (q.kind === 'choice' ? [q.answer] : [])));
      expect(positions.size, deck.id).toBeGreaterThan(1);
    }
  });

  it('no hand-written say-it question accepts two answers that read the same', () => {
    for (const deck of STARTER_DECKS.filter((d) => d.group === 'topics')) {
      for (const q of deck.questions) {
        if (q.kind !== 'say') continue;
        const keys = q.accept.map(liveNorm);
        expect(new Set(keys).size, `${deck.id}: ${q.prompt}`).toBe(keys.length);
      }
    }
  });

  it('no choice question offers the same choice twice', () => {
    for (const deck of STARTER_DECKS) {
      for (const q of deck.questions) {
        if (q.kind === 'choice') expect(new Set(q.choices.map((c) => c.toLowerCase())).size, q.prompt).toBe(q.choices.length);
      }
    }
  });
});
