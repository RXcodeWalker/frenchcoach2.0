import { describe, expect, it } from 'vitest';
import { caughtWords, mergeCaught, numberWords, samePiece, sentenceWords, wordPieces } from '../caught';
import { timedWords } from '../../../../services/tts/wordTimings';

const lit = (sentence: string, heard: string) =>
  sentenceWords(sentence).filter((_, i) => caughtWords(sentence, heard).caught[i]);

describe('sentenceWords', () => {
  it('splits exactly like the recording timings do', () => {
    for (const text of ["  Je  m'appelle\tLéa.\n", 'Il y a un chat.', 'Bonjour', '']) {
      expect(sentenceWords(text)).toEqual(timedWords(text));
    }
  });
});

describe('wordPieces (French normalisation)', () => {
  it('folds case, accents, ligatures and punctuation', () => {
    expect(wordPieces('Été,')).toEqual(['ete']);
    expect(wordPieces('Cœur!')).toEqual(['coeur']);
    expect(wordPieces('français')).toEqual(['francais']);
  });
  it('splits elisions and hyphens, with straight or curly apostrophes', () => {
    expect(wordPieces("l'été")).toEqual(['l', 'ete']);
    expect(wordPieces('l’été')).toEqual(['l', 'ete']);
    expect(wordPieces("l' été")).toEqual(['l', 'ete']);
    expect(wordPieces('peut-être')).toEqual(['peut', 'etre']);
  });
  it('spells numbers written as digits', () => {
    expect(wordPieces('12')).toEqual(['douze']);
    expect(wordPieces('23')).toEqual(['vingt', 'trois']);
    expect(wordPieces('21')).toEqual(['vingt', 'et', 'un']);
    expect(wordPieces('77')).toEqual(['soixante', 'dix', 'sept']);
    expect(wordPieces('80')).toEqual(['quatre', 'vingt']);
    expect(wordPieces('99')).toEqual(['quatre', 'vingt', 'dix', 'neuf']);
    expect(wordPieces('150')).toEqual(['150']);
  });
  it('covers every number 0-99 with at least one word', () => {
    for (let n = 0; n <= 99; n++) expect(numberWords(n).length).toBeGreaterThan(0);
  });
});

describe('samePiece', () => {
  it('counts silent endings, homophones and one-letter slips in long words', () => {
    expect(samePiece('parle', 'parlent')).toBe(true);
    expect(samePiece('petit', 'petits')).toBe(true);
    expect(samePiece('et', 'est')).toBe(true);
    expect(samePiece('manger', 'mangez')).toBe(true);
  });
  it('does not equate different short words', () => {
    expect(samePiece('le', 'la')).toBe(false);
    expect(samePiece('les', 'le')).toBe(false);
    expect(samePiece('chat', 'chap')).toBe(false); // too short for a fuzzy match
  });
});

describe('caughtWords', () => {
  const S = "Je m'appelle Léa et j'habite à Paris.";
  it('lights every word of a full repeat', () => {
    const r = caughtWords(S, "je m'appelle léa et j'habite à paris");
    expect(r.caught.every(Boolean)).toBe(true);
    expect(r.total).toBe(7);
    expect(r.caughtCount).toBe(7);
  });
  it('lights only what was heard, in order, mid-sentence (interim)', () => {
    expect(lit(S, "je m'appelle")).toEqual(['Je', "m'appelle"]);
  });
  it('ignores accents and case and a dropped elision', () => {
    expect(lit(S, 'JE MAPPELLE LEA')).toEqual(['Je', "m'appelle", 'Léa']);
    expect(lit("L'été est chaud.", 'été est chaud')).toEqual(["L'été", 'est', 'chaud.']);
  });
  it('is generous with a recogniser writing digits for number words', () => {
    expect(lit('Il a douze ans.', 'il a 12 ans')).toEqual(['Il', 'a', 'douze', 'ans.']);
    expect(lit('Il a 12 ans.', 'il a douze ans')).toEqual(['Il', 'a', '12', 'ans.']);
  });
  it('treats the same sound as the same word', () => {
    expect(lit('Ils parlent français.', 'ils parle français')).toEqual(['Ils', 'parlent', 'français.']);
  });
  it('does not light a word that was not heard, and never a wrong one', () => {
    expect(lit(S, 'je suis anglais')).toEqual(['Je']);
    expect(lit(S, '')).toEqual([]);
    expect(lit(S, 'hello my name is Tom')).toEqual([]);
  });
  it('lights a skipped word as not caught but the rest as caught', () => {
    expect(lit(S, "je m'appelle et j'habite à paris")).toEqual(['Je', "m'appelle", 'et', "j'habite", 'à', 'Paris.']);
  });
  it('never lights a repeated word in two places for one utterance', () => {
    const r = caughtWords('Le chat et le chien.', 'le chat');
    expect(r.caught).toEqual([true, true, false, false, false]);
  });
  it('keeps order: words said before earlier words do not match backwards', () => {
    expect(lit('Un deux trois', 'trois deux un').length).toBe(1);
  });
  it('does not count punctuation-only words', () => {
    const r = caughtWords('Oui — merci.', 'oui merci');
    expect(r.total).toBe(2);
    expect(r.caught).toEqual([true, false, true]);
  });
  it('handles no sentence', () => {
    expect(caughtWords('', 'bonjour')).toEqual({ caught: [], total: 0, caughtCount: 0 });
  });
});

describe('mergeCaught', () => {
  it('keeps a word lit when a later transcript revision drops it', () => {
    expect(mergeCaught([true, false, false], [false, true, false])).toEqual([true, true, false]);
  });
});
