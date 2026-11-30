import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '../../../../data/questions';
import { H_ASPIRE, H_MUET, LIAISON_RULES, nextWordKind, startsWithVowelSound } from '../liaisonRules';
import { liaisonSpans } from '../liaison';
import { soundFeatures, tokenizeSentence, wordPlayTexts } from '../textFeatures';
import { splitSentences } from '../sentences';
import { LIAISON_CASES } from './liaisonFixtures';

const shape = (sentence: string) => liaisonSpans(sentence).map((s) => [s.rule, s.playText] as const);

describe('liaisonSpans — the fixture', () => {
  it('has at least 40 cases, and exercises every rule and the silence policy', () => {
    expect(LIAISON_CASES.length).toBeGreaterThanOrEqual(40);
    const seen = new Set(LIAISON_CASES.flatMap((c) => c.spans.map(([rule]) => rule)));
    expect([...seen].sort()).toEqual(['C1', 'C2', 'C3', 'F1', 'F2', 'F3', 'F4']);
    expect(LIAISON_CASES.filter((c) => c.spans.length === 0).length).toBeGreaterThanOrEqual(15);
  });

  it('names a source and a reason on every case', () => {
    for (const c of LIAISON_CASES) {
      expect(c.note.length, c.sentence).toBeGreaterThan(5);
      expect(c.source, c.sentence).toBeTruthy();
    }
  });

  it.each(LIAISON_CASES.map((c) => [c.sentence, c] as const))('%s', (_sentence, c) => {
    expect(shape(c.sentence)).toEqual(c.spans.map(([rule, pair]) => [rule, pair]));
  });
});

describe('the trap pairs', () => {
  it('les héros / les heures / les haricots', () => {
    expect(shape('Les héros arrivent.')).toEqual([['F2', 'les héros']]);
    expect(shape('Les heures passent.')).toEqual([['C1', 'les heures']]);
    expect(shape('Les haricots sont verts.')).toEqual([['F2', 'les haricots']]);
  });
  it('et un / un ami', () => {
    expect(shape('Mon père et un ami.')).toEqual([['F1', 'et un'], ['C1', 'un ami']]);
  });
  it('ils ont / ils sont', () => {
    expect(shape('Ils ont faim.').map(([r]) => r)).toEqual(['C2']);
    expect(shape('Ils sont là.')).toEqual([]);
  });
  it('quand il (optional) gets no arc either way', () => {
    expect(shape('Quand il arrive, nous partons.')).toEqual([]);
  });
});

describe('rules carry their sources', () => {
  it('every rule has a summary and a source (a quoted OQLF page, or UNVALIDATED)', () => {
    for (const rule of Object.values(LIAISON_RULES)) {
      expect(rule.summary.length).toBeGreaterThan(3);
      expect(rule.source).toMatch(/OQLF|UNVALIDATED/);
    }
  });
  it('a word is never on both h lists', () => {
    for (const w of H_MUET) expect(H_ASPIRE.has(w), w).toBe(false);
  });
  it('héroïne is h muet, not aspiré (the OQLF list says héros "mais non héroïne")', () => {
    expect(nextWordKind('héroïne')).toBe('h-muet');
    expect(nextWordKind('héros')).toBe('h-aspire');
  });
  it('classifies the next word, and says nothing about a word it does not know', () => {
    expect(nextWordKind('ami')).toBe('vowel');
    expect(nextWordKind('chat')).toBe('unknown');
    expect(nextWordKind('hippopotame')).toBe('unknown');
    expect(nextWordKind('oui')).toBe('unknown');
    expect(nextWordKind('yaourt')).toBe('unknown');
    expect(nextWordKind('onze')).toBe('onze');
    expect(nextWordKind('ouest')).toBe('unknown');
    expect(nextWordKind('outil')).toBe('vowel');
  });
  it('the aligner\'s permissive test still lets an unlisted h-word link, and blocks the listed ones', () => {
    expect(startsWithVowelSound('hippopotames')).toBe(true);
    expect(startsWithVowelSound('haricots')).toBe(false);
    expect(startsWithVowelSound('onze')).toBe(false);
  });
});

describe('liaisonSpans — invariants', () => {
  const sentences = QUESTIONS.flatMap((q) => splitSentences(q.modelAnswer));

  it('sweeps the whole question bank', () => {
    expect(sentences.length).toBeGreaterThan(200);
    let compulsory = 0;
    let forbidden = 0;
    for (const sentence of sentences) {
      const tokens = tokenizeSentence(sentence);
      const spans = liaisonSpans(sentence);
      expect(spans).toEqual(liaisonSpans(sentence)); // deterministic
      const from = new Set<number>();
      for (const s of spans) {
        expect(s.toToken, sentence).toBe(s.fromToken + 1);
        expect(from.has(s.fromToken), sentence).toBe(false);
        from.add(s.fromToken);
        expect(s.playText, sentence).toBe(`${tokens[s.fromToken].norm} ${tokens[s.toToken].norm}`);
        expect(s.consonant, sentence).toEqual(s.kind === 'compulsory' ? expect.stringMatching(/^[zn]$/) : null);
        // Never across punctuation: the two words are separated by spaces only.
        expect(/^\s+$/.test(sentence.normalize('NFC').slice(tokens[s.fromToken].end, tokens[s.toToken].start)), `${sentence} / ${s.playText}`).toBe(true);
        if (s.kind === 'compulsory') compulsory += 1; else forbidden += 1;
      }
    }
    expect(compulsory).toBeGreaterThan(50);
    expect(forbidden).toBeGreaterThanOrEqual(0);
  });

  it('does not stop at a comma, a full stop or a quotation mark', () => {
    expect(shape('Nous, ensemble, partons.')).toEqual([]);
    expect(shape('Nous. Ensemble.')).toEqual([]);
    expect(shape('« Les » amis.')).toEqual([]);
  });
});

describe('liaison features and word plays come from the same spans', () => {
  it('a compulsory span is a "liaison" sound feature that plays the pair; a forbidden one is not a chip', () => {
    const f = soundFeatures('Les enfants jouent.').find((x) => x.family === 'liaison')!;
    expect(f).toMatchObject({ tokenIndex: 0, endTokenIndex: 1, playText: 'les enfants' });
    expect(soundFeatures('Les héros arrivent.').some((x) => x.family === 'liaison')).toBe(false);
    expect(wordPlayTexts('Les héros arrivent.', 1)).toEqual(['héros']);
    expect(wordPlayTexts('Les amis arrivent.', 1)).toEqual(['les amis', 'amis']);
  });
});
