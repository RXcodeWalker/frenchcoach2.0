import { describe, expect, it } from 'vitest';
import { LEVELS, THEMES, type Level, type ThemeId } from '../../../domain/ibdp';
import {
  accentFold,
  buildLexicon,
  checkItem,
  checkText,
  normaliseAnswer,
  parseAnswerKey,
  type ListeningResponse,
} from '../../../features/ibdp/paper2/checker';
import {
  LISTENING_CONTENT_NOTE,
  LISTENING_SETS,
  LISTENING_VOICE_ACCENTS,
  LISTENING_VOICE_IDS,
  listeningSetById,
  listeningSetsFor,
} from '../listeningSets';
import type { GapFillItem, ListeningItem, ListeningText, ShortAnswerItem } from '../listeningTypes';

const THEME_IDS: readonly ThemeId[] = THEMES.map((t) => t.id);
const WORD_RANGE: Record<Level, { min: number; max: number }> = {
  SL: { min: 250, max: 330 },
  HL: { min: 330, max: 420 },
};
const MAX_LINE_CHARS = 400;
const SHORT_ANSWER_MAX_WORDS = 6;
const GAP_MAX_WORDS = 3;

const ALL_TEXTS: readonly (ListeningText & { level: Level; setId: string })[] = LISTENING_SETS.flatMap((s) =>
  s.texts.map((t) => ({ ...t, level: s.level, setId: s.id })),
);
const ALL_ITEMS = ALL_TEXTS.flatMap((t) => t.items.map((item) => ({ item, text: t })));

/** Whitespace-separated tokens holding at least one letter or digit. */
function wordCount(text: string): number {
  return text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

/** Every written-out form of an answer key (all parts concatenated, all bracket choices). */
function expansions(key: string): string[] {
  let forms = [''];
  for (const part of parseAnswerKey(key).parts) forms = forms.flatMap((f) => part.variants.map((v) => `${f} ${v}`.trim()));
  return forms;
}

/** The French strings of an item, for typography and English-leak checks. */
function frenchStrings(item: ListeningItem): string[] {
  switch (item.kind) {
    case 'short-answer':
      return [item.prompt, ...item.accept, ...(item.reject ?? []), item.appModel];
    case 'gap-fill':
      return [item.sentence, ...item.accept, ...(item.reject ?? []), item.appModel];
    case 'who-says-what':
      return [item.statement];
    case 'multiple-choice-abc':
      return [item.stem, ...item.options];
    case 'choose-n-true':
      return [...item.statements];
  }
}

function expectFrenchTypography(label: string, text: string): void {
  expect(text.trim(), label).toBe(text);
  expect(text, label).not.toMatch(/\S[?:;!]/);
  expect(text, label).not.toMatch(/[\u00a0\u202f]/);
  expect(text, label).not.toMatch(/ {2}/);
  expect(text, label).not.toContain("'");
  expect(text, label).not.toMatch(/«\S|\S»/);
  expect((text.match(/«/g) ?? []).length, label).toBe((text.match(/»/g) ?? []).length);
}

const ENGLISH = / (the|and|you|your|what|how|why|is|are|of|with|this|that|they|he|she|it|because|to) /;

describe('listening sets — shape', () => {
  it('has four sets per level with stable ids', () => {
    for (const level of LEVELS) expect(listeningSetsFor(level), level).toHaveLength(4);
    const ids = LISTENING_SETS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of LISTENING_SETS) {
      expect(s.id).toMatch(/^l2-(sl|hl)-\d$/);
      expect(s.id.startsWith(`l2-${s.level.toLowerCase()}-`), s.id).toBe(true);
      expect(listeningSetById(s.id)).toBe(s);
      s.texts.forEach((t, i) => expect(t.id, s.id).toBe(`${s.id}-${'abc'[i]}`));
    }
    expect(listeningSetById('l2-sl-9')).toBeUndefined();
  });

  it('item ids follow <textId>-qNN in order, and are unique', () => {
    for (const t of ALL_TEXTS) {
      t.items.forEach((item, i) => expect(item.id).toBe(`${t.id}-q${String(i + 1).padStart(2, '0')}`));
    }
    const ids = ALL_ITEMS.map(({ item }) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every set is worth exactly 25 marks, roughly evenly spread over its three texts', () => {
    for (const s of LISTENING_SETS) {
      const perText = s.texts.map((t) => t.items.reduce((sum, item) => sum + item.marks, 0));
      expect(perText.reduce((a, b) => a + b, 0), s.id).toBe(25);
      for (const m of perText) {
        expect(m, s.id).toBeGreaterThanOrEqual(7);
        expect(m, s.id).toBeLessThanOrEqual(9);
      }
    }
  });

  it('each set draws its three texts from three different themes', () => {
    for (const s of LISTENING_SETS) {
      for (const t of s.texts) expect(THEME_IDS, t.id).toContain(t.themeId);
      expect(new Set(s.texts.map((t) => t.themeId)).size, s.id).toBe(3);
    }
  });

  it('across a level’s four sets, every theme appears at least twice', () => {
    for (const level of LEVELS) {
      const themes = listeningSetsFor(level).flatMap((s) => s.texts.map((t) => t.themeId));
      for (const id of THEME_IDS) expect(themes.filter((t) => t === id).length, `${level} ${id}`).toBeGreaterThanOrEqual(2);
    }
  });

  it('each set uses short-answer, who-says-what, multiple-choice and exactly one choose-5-of-10; HL also uses gap-fill', () => {
    for (const s of LISTENING_SETS) {
      const kinds = s.texts.flatMap((t) => t.items.map((item) => item.kind));
      for (const kind of ['short-answer', 'who-says-what', 'multiple-choice-abc'] as const) expect(kinds, s.id).toContain(kind);
      expect(kinds.filter((k) => k === 'choose-n-true'), s.id).toHaveLength(1);
      if (s.level === 'HL') expect(kinds, s.id).toContain('gap-fill');
    }
  });

  it('gap-fill appears only at HL', () => {
    for (const { item, text } of ALL_ITEMS) if (item.kind === 'gap-fill') expect(text.level, item.id).toBe('HL');
  });

  it('marks: 1 per item, 5 for choose-n-true', () => {
    for (const { item } of ALL_ITEMS) expect(item.marks, item.id).toBe(item.kind === 'choose-n-true' ? 5 : 1);
  });

  it('every text has an intro, a form label and an English gloss', () => {
    for (const t of ALL_TEXTS) {
      expect(t.intro, t.id).toMatch(/^Vous allez entendre /);
      expect(t.appForm.trim().length, t.id).toBeGreaterThan(3);
      expect(t.appEn.trim().length, t.id).toBeGreaterThan(10);
    }
  });
});

describe('listening sets — texts and voices', () => {
  it('word counts fit the level (SL 250–330, HL 330–420)', () => {
    for (const t of ALL_TEXTS) {
      const n = wordCount(t.lines.map((l) => l.text).join(' '));
      const { min, max } = WORD_RANGE[t.level];
      expect(n, `${t.id} has ${n} words`).toBeGreaterThanOrEqual(min);
      expect(n, `${t.id} has ${n} words`).toBeLessThanOrEqual(max);
    }
  });

  it('lines are at most 400 characters and spoken by a speaker of the text', () => {
    for (const t of ALL_TEXTS) {
      const ids = t.speakers.map((sp) => sp.id);
      for (const line of t.lines) {
        expect(line.text.length, `${t.id}: ${line.text.slice(0, 40)}`).toBeLessThanOrEqual(MAX_LINE_CHARS);
        expect(ids, t.id).toContain(line.speaker);
      }
      for (const id of ids) expect(t.lines.some((l) => l.speaker === id), `${t.id} ${id} speaks`).toBe(true);
    }
  });

  it('1–3 speakers per text, ids s1…, valid voices with matching accents', () => {
    for (const t of ALL_TEXTS) {
      expect(t.speakers.length, t.id).toBeGreaterThanOrEqual(1);
      expect(t.speakers.length, t.id).toBeLessThanOrEqual(3);
      t.speakers.forEach((sp, i) => {
        expect(sp.id, t.id).toBe(`s${i + 1}`);
        expect(LISTENING_VOICE_IDS, t.id).toContain(sp.voice);
        expect(sp.appAccent, t.id).toBe(LISTENING_VOICE_ACCENTS[sp.voice as keyof typeof LISTENING_VOICE_ACCENTS]);
        expect(sp.label.trim().length, t.id).toBeGreaterThan(0);
      });
      expect(new Set(t.speakers.map((sp) => sp.voice)).size, `${t.id}: one voice per speaker`).toBe(t.speakers.length);
    }
  });

  it('every set uses at least two accents from outside metropolitan France', () => {
    for (const s of LISTENING_SETS) {
      const accents = new Set(s.texts.flatMap((t) => t.speakers.map((sp) => sp.appAccent)).filter((a) => a !== 'France'));
      expect(accents.size, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('the voice list is the nine agreed voices', () => {
    expect([...LISTENING_VOICE_IDS].sort()).toEqual(
      ['antoine', 'ariane', 'brigitte', 'charline', 'fabrice', 'gerard', 'henri', 'jean', 'sylvie'],
    );
  });
});

describe('listening sets — items', () => {
  it('who-says-what appears only on two-speaker texts and names one of them or both', () => {
    for (const { item, text } of ALL_ITEMS) {
      if (item.kind !== 'who-says-what') continue;
      expect(text.speakers, item.id).toHaveLength(2);
      expect(['s1', 's2', 'both'], item.id).toContain(item.answer);
    }
  });

  it('choose-n-true has ten distinct statements and `marks` distinct true indexes', () => {
    for (const { item } of ALL_ITEMS) {
      if (item.kind !== 'choose-n-true') continue;
      expect(item.statements, item.id).toHaveLength(10);
      expect(new Set(item.statements).size, item.id).toBe(10);
      expect(item.answer, item.id).toHaveLength(item.marks);
      expect(new Set(item.answer).size, item.id).toBe(item.marks);
      for (const i of item.answer) expect(i >= 0 && i < 10, item.id).toBe(true);
    }
  });

  it('multiple choice has three distinct options, and the key is not always the same letter', () => {
    const answers: number[] = [];
    for (const { item } of ALL_ITEMS) {
      if (item.kind !== 'multiple-choice-abc') continue;
      expect(new Set(item.options).size, item.id).toBe(3);
      answers.push(item.answer);
    }
    for (const letter of [0, 1, 2]) expect(answers.filter((a) => a === letter).length).toBeGreaterThanOrEqual(answers.length / 6);
  });

  it('every answer key parses, and appModel is one of its forms', () => {
    for (const { item } of ALL_ITEMS) {
      if (item.kind !== 'short-answer' && item.kind !== 'gap-fill') continue;
      const forms = item.accept.flatMap((k) => expansions(k)).map(normaliseAnswer);
      expect(forms, item.id).toContain(normaliseAnswer(item.appModel));
    }
  });

  it('short answers are 1–6 words; gap-fill answers at most three words', () => {
    for (const { item } of ALL_ITEMS) {
      if (item.kind !== 'short-answer' && item.kind !== 'gap-fill') continue;
      const cap = item.kind === 'gap-fill' ? GAP_MAX_WORDS : SHORT_ANSWER_MAX_WORDS;
      for (const key of item.accept) {
        for (const form of expansions(key)) {
          const n = normaliseAnswer(form).split(' ').length;
          expect(n, `${item.id}: ${form}`).toBeGreaterThanOrEqual(1);
          expect(n, `${item.id}: ${form}`).toBeLessThanOrEqual(cap);
        }
      }
    }
  });

  it('gap-fill: one gap, and the answer is heard verbatim in the text', () => {
    for (const { item, text } of ALL_ITEMS) {
      if (item.kind !== 'gap-fill') continue;
      const gapItem: GapFillItem = item;
      expect(gapItem.sentence.split('___').length - 1, item.id).toBe(1);
      // Elided articles (« d’arroser ») split off, so the heard word stands alone.
      const transcript = normaliseAnswer(text.lines.map((l) => l.text).join(' ')).replace(/'/g, ' ');
      expect(` ${transcript} `, item.id).toContain(` ${normaliseAnswer(gapItem.appModel)} `);
    }
  });

  it('no reject phrase is contained in an accepted form', () => {
    for (const { item } of ALL_ITEMS) {
      if (item.kind !== 'short-answer' && item.kind !== 'gap-fill') continue;
      const keyed: ShortAnswerItem | GapFillItem = item;
      const forms = keyed.accept.flatMap((k) => expansions(k)).map((f) => ` ${normaliseAnswer(f)} `);
      for (const r of keyed.reject ?? []) {
        for (const f of forms) expect(f, `${item.id}: "${r}"`).not.toContain(` ${normaliseAnswer(r)} `);
      }
    }
  });
});

/** Words that carry meaning (4+ letters, accents off, elisions split), for the appLines check. */
const FUNCTION_WORDS = new Set(['avec', 'dans', 'pour', 'vers', 'avant', 'chez', 'elle', 'elles', 'leur', 'leurs', 'sont', 'quand', 'plus', 'tout', 'dune', 'depuis']);
function contentWords(text: string): string[] {
  return normaliseAnswer(text)
    .replace(/'/g, ' ')
    .split(' ')
    .map(accentFold)
    .filter((w) => w.length >= 4 && !FUNCTION_WORDS.has(w));
}

describe('listening sets — where each answer is heard (appLines)', () => {
  it('every item names at least one line, all in range, without repeats', () => {
    for (const { item, text } of ALL_ITEMS) {
      expect(item.appLines.length, item.id).toBeGreaterThan(0);
      expect(new Set(item.appLines).size, item.id).toBe(item.appLines.length);
      for (const i of item.appLines) {
        expect(Number.isInteger(i) && i >= 0 && i < text.lines.length, `${item.id}: line ${i}`).toBe(true);
      }
    }
  });

  it('items follow the audio: first appLines never go backwards (choose-n-true aside)', () => {
    for (const t of ALL_TEXTS) {
      let last = -1;
      for (const item of t.items) {
        if (item.kind === 'choose-n-true') continue;
        const first = Math.min(...item.appLines);
        expect(first, `${item.id} starts at line ${first}, before line ${last}`).toBeGreaterThanOrEqual(last);
        last = first;
      }
    }
  });

  it('who-says-what lines are spoken by the speaker(s) the key names', () => {
    for (const { item, text } of ALL_ITEMS) {
      if (item.kind !== 'who-says-what') continue;
      const speakers = new Set(item.appLines.map((i) => text.lines[i].speaker));
      const expected = item.answer === 'both' ? ['s1', 's2'] : [item.answer];
      expect([...speakers].sort(), item.id).toEqual(expected);
    }
  });

  it('short-answer and gap-fill: some key form has all its content words in the named lines', () => {
    for (const { item, text } of ALL_ITEMS) {
      if (item.kind !== 'short-answer' && item.kind !== 'gap-fill') continue;
      const heard = new Set(item.appLines.flatMap((i) => contentWords(text.lines[i].text)));
      const forms = [item.appModel, ...item.accept.flatMap((k) => expansions(k))];
      const found = forms.some((f) => {
        const words = contentWords(f);
        return words.length > 0 && words.every((w) => heard.has(w));
      });
      expect(found, `${item.id}: "${item.appModel}" not heard in lines ${item.appLines.join(', ')}`).toBe(true);
    }
  });
});

describe('listening sets — French', () => {
  it('follows French typography in every French string', () => {
    for (const t of ALL_TEXTS) {
      expectFrenchTypography(`${t.id} intro`, t.intro);
      for (const sp of t.speakers) expectFrenchTypography(`${t.id} speaker`, sp.label);
      for (const line of t.lines) expectFrenchTypography(`${t.id} line`, line.text);
      for (const item of t.items) for (const s of frenchStrings(item)) expectFrenchTypography(item.id, s);
    }
  });

  it('no English leaks into French fields', () => {
    for (const t of ALL_TEXTS) {
      const strings = [t.intro, ...t.lines.map((l) => l.text), ...t.items.flatMap(frenchStrings)];
      for (const s of strings) expect(` ${s.toLowerCase()} `, `${t.id}: ${s.slice(0, 50)}`).not.toMatch(ENGLISH);
    }
  });

  it('never claims to be IB, official or a real exam', () => {
    const strings = [
      LISTENING_CONTENT_NOTE,
      ...ALL_TEXTS.flatMap((t) => [t.intro, t.appEn, ...t.lines.map((l) => l.text)]),
    ];
    for (const s of strings) expect(s).not.toMatch(/\bIB\b|baccalauréat international|officiel|official|past paper|real exam/i);
    expect(LISTENING_CONTENT_NOTE).toMatch(/original/i);
  });
});

describe('listening sets — answer keys under the checker', () => {
  function keyResponse(item: ListeningItem): ListeningResponse {
    switch (item.kind) {
      case 'short-answer':
      case 'gap-fill':
        return item.appModel;
      case 'who-says-what':
      case 'multiple-choice-abc':
      case 'choose-n-true':
        return item.answer;
    }
  }

  it.each(ALL_TEXTS.map((t) => [t.id, t] as const))('%s: every key (appModel and option keys) earns full marks', (_id, text) => {
    const responses = Object.fromEntries(text.items.map((item) => [item.id, keyResponse(item)]));
    const result = checkText(text, responses);
    for (const check of result.items) expect(check.marks, `${check.itemId} ${check.reason}`).toBe(check.max);
    expect(result.marks).toBe(result.max);
  });

  /** Learner answers found by review: each must earn the mark (checkItem with the text's lexicon, as checkText does). */
  const LEARNER_ANSWERS: readonly (readonly [string, string])[] = [
    ['l2-sl-1-a-q05', 'blessé au genou'],
    ['l2-sl-1-a-q05', 'blessée au genou'],
    ['l2-sl-1-a-q05', 'elle s’est blessée au genou'],
    ['l2-sl-3-c-q04', 'le plus rapide attend le plus lent'],
    ['l2-sl-3-c-q04', 'le plus rapide attend toujours le plus lent'],
    ['l2-sl-3-c-q04', 'on ne laisse personne derrière'],
    ['l2-hl-2-b-q02', 'elle a contredit le directeur'],
    ['l2-hl-2-b-q08', 'la fille d’Hélène'],
    ['l2-sl-4-c-q01', '20'],
    ['l2-sl-4-c-q01', '20 élèves'],
    ['l2-sl-4-c-q01', 'vingt élèves'],
    ['l2-hl-4-a-q01', 'qu’elle ne reprenne pas ses études'],
    ['l2-sl-1-b-q01', 'elle recoud des boutons'],
    ['l2-sl-1-b-q01', 'recoudre des boutons'],
  ];

  it.each(LEARNER_ANSWERS)('%s accepts « %s »', (itemId, answer) => {
    const found = ALL_ITEMS.find(({ item }) => item.id === itemId);
    expect(found, itemId).toBeDefined();
    const { item, text } = found!;
    const check = checkItem(item, answer, text.speakers, buildLexicon(text));
    expect(check.marks, check.reason).toBe(item.marks);
  });

  it('l2-sl-2-c-q08 rejects the near-miss « Irlande »', () => {
    const { item, text } = ALL_ITEMS.find(({ item: i }) => i.id === 'l2-sl-2-c-q08')!;
    expect(checkItem(item, 'en Irlande', text.speakers, buildLexicon(text)).marks).toBe(0);
  });

  it('every accepted form of every key earns the mark, with the text’s lexicon', () => {
    for (const t of ALL_TEXTS) {
      const lexicon = buildLexicon(t);
      for (const item of t.items) {
        if (item.kind !== 'short-answer' && item.kind !== 'gap-fill') continue;
        for (const key of item.accept) {
          for (const form of expansions(key)) {
            const check = checkItem(item, form, t.speakers, lexicon);
            expect(check.marks, `${item.id}: "${form}" → ${check.reason}`).toBe(1);
          }
        }
      }
    }
  });
});
