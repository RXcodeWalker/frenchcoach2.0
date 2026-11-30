import { describe, expect, it } from 'vitest';
import { findPrompt } from '../../../data/answerBuilder';
import { BUILD_ORDER, activeSlot, answerText, buildQuestion, pick, rightCard, seededRandom, start } from '../engine';
import { contentTokens, foldTokens, partHeard, partsHeard } from '../heard';

function built(id = 'ab-free-1', frame: 'past' | 'future' = 'past') {
  const q = buildQuestion(findPrompt(id)!, frame, BUILD_ORDER, seededRandom(2));
  let s = start(q);
  for (let slot = activeSlot(s); slot; slot = activeSlot(s)) s = pick(s, rightCard(q, slot).id).state;
  return s;
}

describe('folding what was heard', () => {
  it('ignores accents, capitals, punctuation, hyphens and apostrophes', () => {
    expect(foldTokens('Qu’est-ce que J’ADORE, à l’école !')).toEqual(['qu', 'est', 'ce', 'que', 'j', 'adore', 'a', 'l', 'ecole']);
    expect(foldTokens('cœur')).toEqual(['coeur']);
    expect(foldTokens('')).toEqual([]);
  });

  it('keeps only words that show a part was said', () => {
    expect(contentTokens('J’adore ça')).toEqual(['adore']);
    expect(contentTokens('Par exemple, après un match, je dors beaucoup mieux.')).toEqual(['exemple', 'apres', 'match', 'dors', 'beaucoup', 'mieux']);
    expect(contentTokens('Mais')).toEqual(['mais']);
  });
});

describe('matching a part', () => {
  it('finds a part said as written', () => {
    expect(partHeard('parce que c’est amusant et que ça me détend', foldTokens('parce que c’est amusant et que ça me détend'))).toEqual({ heard: true, share: 1 });
  });

  it('forgives a few words dropped and a one-letter spelling slip', () => {
    const r = partHeard('parce que c’est amusant et que ça me détend', foldTokens('parce que c’est amusante et ça me détend'));
    expect(r.heard).toBe(true);
    expect(partHeard('Le week-end dernier, nous avons gagné un match important.', foldTokens('le week end dernier nous avons gagne un match importants')).heard).toBe(true);
  });

  it('says a part was not picked up when most of it is missing, and never calls it wrong', () => {
    const r = partHeard('Par exemple, après un match, je dors beaucoup mieux.', foldTokens('par exemple'));
    expect(r.heard).toBe(false);
    expect(r.share).toBeLessThan(0.6);
    expect(partHeard('Mais', []).heard).toBe(false);
  });

  it('does not count one heard word twice', () => {
    expect(partHeard('beaucoup beaucoup beaucoup', foldTokens('beaucoup')).heard).toBe(false);
  });

  it('is not fooled by a word that only looks close', () => {
    expect(partHeard('chat', foldTokens('chats')).heard).toBe(false); // too short to forgive
    expect(partHeard('mieux', foldTokens('mieux')).heard).toBe(true);
    expect(partHeard('dormir', foldTokens('dormer')).heard).toBe(true);
    expect(partHeard('dormir', foldTokens('manger')).heard).toBe(false);
  });
});

describe('a whole answer', () => {
  it('finds all five parts when the answer is said', () => {
    const s = built();
    const result = partsHeard(s, answerText(s)!);
    expect(result.map(r => r.slot)).toEqual(['opinion', 'reason', 'example', 'connective', 'timeFrame']);
    expect(result.every(r => r.heard)).toBe(true);
  });

  it('finds only what was said', () => {
    const s = built('ab-school-2', 'future');
    const result = partsHeard(s, 'Je trouve que c’est passionnant parce qu’on apprend comment les gens vivaient autrefois');
    expect(Object.fromEntries(result.map(r => [r.slot, r.heard]))).toEqual({
      opinion: true, reason: true, example: false, connective: false, timeFrame: false,
    });
  });

  it('finds nothing in silence', () => {
    expect(partsHeard(built(), '').every(r => !r.heard)).toBe(true);
  });

  it('finds every part of every answer when it is read out whole', () => {
    for (const id of ['ab-free-1', 'ab-tech-2', 'ab-work-3', 'ab-holidays-2', 'ab-food-3']) {
      for (const frame of ['past', 'future'] as const) {
        const s = built(id, frame);
        expect(partsHeard(s, answerText(s)!).every(r => r.heard), `${id} ${frame}`).toBe(true);
      }
    }
  });
});
