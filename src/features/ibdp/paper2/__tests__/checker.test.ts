import { describe, expect, it } from 'vitest';
import { LISTENING_MARKING_RULES } from '../../../../domain/ibdp';
import type {
  ChooseTrueItem,
  GapFillItem,
  ListeningSet,
  ListeningText,
  MultipleChoiceItem,
  ShortAnswerItem,
  WhoSaysWhatItem,
} from '../../../../data/ibdp/listeningTypes';
import * as checker from '../checker';
import {
  CHECKER_LIMITS,
  RULE_IMPLEMENTATIONS,
  buildLexicon,
  checkItem,
  checkSet,
  checkText,
  editBudget,
  hasSpokenNegation,
  isInflectionOf,
  exceedsLengthCap,
  hasNegation,
  isMostlyEnglish,
  normaliseAnswer,
  parseAnswerKey,
  phoneticFold,
  tokenise,
} from '../checker';

const sa = (accept: string[], reject?: string[], prompt = 'Comment Léa va-t-elle au travail ?'): ShortAnswerItem => ({
  id: 'l2-sl-1-a-q01',
  kind: 'short-answer',
  marks: 1,
  prompt,
  accept,
  reject,
  appModel: accept[0].replace(/[()]/g, ''),
  appLines: [0],
});

const gf = (accept: string[], sentence = 'Chaque matin, Léa va ___ à pied.', reject?: string[]): GapFillItem => ({
  id: 'l2-hl-1-a-q02',
  kind: 'gap-fill',
  marks: 1,
  sentence,
  accept,
  reject,
  appModel: accept[0].replace(/[()]/g, ''),
  appLines: [0],
});

const mark = (item: ShortAnswerItem | GapFillItem, answer: string | null) => {
  const r = checkItem(item, answer);
  return `${r.marks}:${r.reason}`;
};

describe('normalisation', () => {
  it('NFC, lowercase, one apostrophe, punctuation off, spaces collapsed', () => {
    expect(normaliseAnswer('  L’École…  « Très »  bien ! ')).toBe("l'école très bien");
    expect(normaliseAnswer('été')).toBe('été');
    expect(normaliseAnswer('?!…')).toBe('');
  });

  it('splits elisions and hyphens, keeps aujourd’hui whole', () => {
    expect(tokenise("l'école")).toEqual(['l', 'école']);
    expect(tokenise("Il n'aime pas")).toEqual(['il', 'ne', 'aime', 'pas']);
    expect(tokenise('aujourd’hui')).toEqual(['aujourdhui']);
    expect(tokenise('grand-mère')).toEqual(['grand', 'mère']);
  });
});

describe('rule 6 — answer-key notation', () => {
  it('brackets are optional, " / " separates alternatives', () => {
    expect(parseAnswerKey('(le) train / le TGV').parts).toEqual([{ variants: ['le train', 'train', 'le TGV'] }]);
  });

  it('" + " joins required parts, each with its own alternatives', () => {
    const k = parseAnswerKey('à vélo / en vélo + (le) matin');
    expect(k.parts.map((p) => p.variants)).toEqual([['à vélo', 'en vélo'], ['le matin', 'matin']]);
  });

  it('several brackets multiply out, and a bracket may sit inside a word', () => {
    expect(parseAnswerKey('(en) (très) bonne santé').parts[0].variants).toHaveLength(4);
    expect(parseAnswerKey('(l’)ami(e)').parts[0].variants).toEqual(['l’amie', 'l’ami', 'amie', 'ami']);
  });

  it('throws on keys that do not parse', () => {
    for (const bad of ['', '  ', '(le train', 'le) train', '((le)) train', '() train', 'train / ', 'train/bus', 'train + ', '(le)', '(le / la) gare', 'a+b']) {
      expect(() => parseAnswerKey(bad), bad).toThrow();
    }
  });

  it('an item marks every written-out form as right', () => {
    const item = sa(['(le) train / le TGV']);
    expect(mark(item, 'train')).toBe('1:accepted');
    expect(mark(item, 'le train')).toBe('1:accepted');
    expect(mark(item, 'le TGV')).toBe('1:accepted');
    expect(mark(item, 'TGV')).toBe('1:accepted');
  });

  it('a malformed key on an item throws (the content test catches it)', () => {
    expect(() => checkItem(sa(['(le train']), 'train')).toThrow();
  });
});

describe('rule 1 — incomplete, shifts the focus, same meaning', () => {
  it('accepts any listed same-meaning wording', () => {
    const item = sa(['elle est fatiguée / elle est épuisée']);
    expect(mark(item, 'Elle est épuisée.')).toBe('1:accepted');
    expect(mark(item, 'elle est fatiguée')).toBe('1:accepted');
    expect(mark(item, 'elle est contente')).toBe('0:no_match');
  });

  it('an answer missing a " + " part is incomplete and earns nothing', () => {
    const item = sa(['(le) prix + (la) distance']);
    expect(mark(item, 'le prix et la distance')).toBe('1:accepted');
    expect(mark(item, 'la distance, puis le prix')).toBe('1:accepted');
    const r = checkItem(item, 'le prix');
    expect([r.marks, r.reason, r.verdict]).toEqual([0, 'incomplete', 'wrong']);
  });

  it('a reject phrase anywhere outside the key words shifts the meaning', () => {
    const item = sa(['(le) train'], ['bus']);
    expect(mark(item, 'le train')).toBe('1:accepted');
    expect(mark(item, 'le train ou le bus')).toBe('0:shifts_meaning');
    expect(mark(item, 'le bus')).toBe('0:no_match');
    expect(mark(item, 'le train puis le buss')).toBe('0:shifts_meaning');
  });

  it('an added negation the key does not contain shifts the meaning', () => {
    const item = sa(['(elle) aime (le) sport']);
    expect(mark(item, "elle n'aime pas le sport")).toBe('0:shifts_meaning');
    expect(mark(item, "elle n'aime plus le sport")).toBe('0:shifts_meaning');
    expect(mark(item, "elle n'aime jamais le sport")).toBe('0:shifts_meaning');
    expect(mark(item, 'elle aime aucun sport')).toBe('0:shifts_meaning');
    expect(mark(item, 'elle aime pas le sport')).toBe('0:shifts_meaning');
  });

  it('a negation the key or the question already holds is fine', () => {
    expect(mark(sa(['(elle) ne mange pas de viande']), "elle ne mange pas de viande")).toBe('1:accepted');
    const askedNegatively = sa(['(c’est) trop cher'], undefined, 'Pourquoi Léa ne prend-elle pas le bus ?');
    expect(mark(askedNegatively, "elle ne prend pas le bus parce que c'est trop cher")).toBe('1:accepted');
  });

  it('number words and digits are the same answer; another number shifts the meaning', () => {
    const item = sa(['deux frères']);
    expect(mark(item, '2 frères')).toBe('1:accepted');
    expect(mark(item, 'deux frères')).toBe('1:accepted');
    expect(mark(sa(['2 frères']), 'deux frères')).toBe('1:accepted');
    expect(mark(item, 'trois frères')).toBe('0:no_match');
    expect(mark(sa(['15 euros']), '15 euros ou 20 euros')).toBe('0:shifts_meaning');
  });

  it('reads French and Belgian/Swiss number words 0–100 and years', () => {
    const n = (s: string) => tokenise(s).join(' ');
    expect(n('vingt et un')).toBe('21');
    expect(n('soixante et onze')).toBe('71');
    expect(n('quatre-vingt-dix-sept')).toBe('97');
    expect(n('quatre-vingts')).toBe('80');
    expect(n('soixante-dix')).toBe(n('septante'));
    expect(n('nonante-neuf')).toBe('99');
    expect(n('cent')).toBe('100');
    expect(n('zéro')).toBe('0');
    expect(n('deux mille vingt-quatre')).toBe('2024');
    expect(n('mille neuf cent quatre-vingt-dix-huit')).toBe('1998');
    expect(n('dix-neuf cent quatre-vingt-cinq')).toBe('1985');
    expect(n('deux trois jours')).toBe('2 3 jours');
    expect(n('un train')).toBe('un train');
    expect(n('vingt et une personnes')).toBe('21 personnes');
  });

  it('« un » and « 1 » are the same, and another number than the key’s « un » shifts the meaning', () => {
    expect(mark(sa(['un frère']), '1 frère')).toBe('1:accepted');
    expect(mark(sa(['un frère']), 'deux frères')).toBe('0:shifts_meaning');
  });

  it('determiners un/une, le/la, du/de la are droppable and interchangeable', () => {
    expect(mark(sa(['(pour acheter) une voiture / une auto']), 'pour acheter un auto')).toBe('1:accepted');
    expect(mark(sa(['une voiture']), 'voiture')).toBe('1:accepted');
    expect(mark(sa(['une voiture']), 'la voiture')).toBe('1:accepted');
    expect(mark(sa(['(il boit) du lait']), 'il boit de la lait')).toBe('1:accepted');
    expect(mark(sa(['le vélo']), 'un vélo')).toBe('1:accepted');
    expect(mark(gf(['une voiture'], 'Il veut acheter ___.'), 'un voiture').startsWith('0:')).toBe(true);
  });

  it('written times read as their words; « :00 » is not a number', () => {
    const t = (x: string) => tokenise(x).join(' ');
    for (const x of ['10h', '10 h', '10h00', '10:00', '10 H 00', 'dix heures', '10 heures', 'dix heure']) expect(t(x), x).toBe('10 heures');
    expect(t('22h30')).toBe(t('vingt-deux heures trente'));
    expect(t('30 min')).toBe(t('trente minutes'));
    expect(t('30min')).toBe('30 minutes');
    const item = sa(['(à) dix heures']);
    for (const a of ['à 10h00', '10h', 'vers dix heure', '10:00', 'à 10 h']) expect(mark(item, a), a).toBe('1:accepted');
    expect(mark(item, '10h30')).toBe('0:shifts_meaning');
    expect(mark(sa(['trente minutes']), '30 min')).toBe('1:accepted');
  });
});

describe('rule 2 — spelling and grammar slips', () => {
  it('missing accents are a spelling slip', () => {
    expect(mark(sa(['(à l’)école']), 'a l ecole')).toBe('1:spelling_accepted');
    expect(mark(sa(['(la) bibliothèque']), 'la bibliotheque')).toBe('1:spelling_accepted');
  });

  it('one edit for 4–7 letters (« tran » for « train »), two for 8 or more', () => {
    expect(editBudget(3)).toBe(0);
    expect(editBudget(4)).toBe(1);
    expect(editBudget(7)).toBe(1);
    expect(editBudget(8)).toBe(2);
    expect(mark(sa(['(le) train']), 'le tran')).toBe('1:spelling_accepted');
    expect(mark(sa(['(la) bibliothèque']), 'la bibliotèke')).toBe('1:spelling_accepted');
    expect(mark(sa(['(un) concert']), 'un konsrt')).toBe('0:no_match');
  });

  it('no tolerance for words of three letters or fewer, or for numbers', () => {
    expect(mark(sa(['(le) bus']), 'le bis')).toBe('0:no_match');
    expect(mark(sa(['(le) lac']), 'le lag')).toBe('0:no_match');
    expect(mark(sa(['15 euros']), '16 euros')).toBe('0:no_match');
    expect(mark(sa(['quinze euros']), 'quinse euros')).toBe('0:no_match');
  });

  it('a slip that changes the first letter is not a slip (« père » ≠ « mère »)', () => {
    expect(mark(sa(['(sa) mère']), 'sa père')).toBe('0:no_match');
    expect(mark(sa(['(le) mardi']), 'le lardi')).toBe('0:no_match');
  });

  it('a fuzzy match that lands on a reject word or on another part is not accepted', () => {
    expect(mark(sa(['(la) salle'], ['sale']), 'la sale')).toBe('0:no_match');
    expect(mark(sa(['(la) salle']), 'la sale')).toBe('1:spelling_accepted');
    expect(mark(sa(['(la) poste + (la) porte']), 'la porte')).toBe('0:incomplete');
  });

  it('gap-fill: endings are strict (agreement, verb forms), the stem tolerates a slip', () => {
    const fem = gf(['préférée'], 'Sa saison ___ est l’hiver.');
    expect(mark(fem, 'préférée')).toBe('1:accepted');
    expect(mark(fem, 'préféré').startsWith('0:')).toBe(true);
    expect(mark(fem, 'preférée')).toBe('1:spelling_accepted');
    expect(mark(fem, 'preferee')).toBe('1:spelling_accepted');
    expect(mark(fem, 'préférèe')).toBe('0:grammar_gap');
  });

  it('gap-fill: an accent may be left out, never changed or added', () => {
    const masc = gf(['préféré'], 'Son plat ___ est la poutine.');
    expect(mark(masc, 'prefere')).toBe('1:spelling_accepted');
    expect(mark(masc, 'préfere')).toBe('1:spelling_accepted');
    expect(mark(masc, 'préfère')).toBe('0:grammar_gap');
    expect(mark(masc, 'prèféré')).toBe('0:grammar_gap');
    expect(mark(gf(['préférée'], 'Sa saison ___ est l’hiver.'), 'preferee')).toBe('1:spelling_accepted');
    expect(mark(gf(['parle'], 'Elle ___ trois langues.'), 'parlé')).toBe('0:grammar_gap');
    expect(mark(gf(['a'], 'Il ___ vingt ans.'), 'à')).toBe('0:grammar_gap');
    expect(mark(gf(['à'], 'Il habite ___ Genève.'), 'a')).toBe('0:grammar_gap');
    expect(mark(gf(['(l’)école'], 'Le matin, il va à ___.'), 'ecole')).toBe('1:spelling_accepted');
    expect(mark(gf(['train'], 'Elle prend le ___ de 8 h.'), 'trains')).toBe('0:grammar_gap');
    expect(mark(gf(['finissait'], 'Le cours ___ tard.'), 'finissais')).toBe('0:grammar_gap');
  });
});

describe('rule 2 — real-word slips (lexicon guard)', () => {
  const lexicon = new Set(['cousin', 'cousine', 'mars', 'mari', 'train', 'bateau', 'faisait']);
  const markL = (item: ShortAnswerItem | GapFillItem, answer: string) => {
    const r = checkItem(item, answer, [], lexicon);
    return `${r.marks}:${r.reason}`;
  };

  it('a different word from the text is never a fuzzy slip of the key word', () => {
    expect(markL(sa(['(sa) cousine']), 'sa cousin')).toBe('0:no_match');
    expect(markL(sa(['(son) mari']), 'son mars')).toBe('0:no_match');
    expect(mark(sa(['(son) mari']), 'son mars')).toBe('1:spelling_accepted');
    expect(markL(gf(['cousine'], 'Elle voit sa ___ samedi.'), 'cousin').startsWith('0:')).toBe(true);
  });

  it('a slip that is not a word of the text is still accepted', () => {
    expect(markL(sa(['(sa) cousine']), 'sa cousinne')).toBe('1:spelling_accepted');
    expect(markL(sa(['(le) train']), 'le tran')).toBe('1:spelling_accepted');
    expect(markL(sa(['(en) bateau']), 'en bato')).toBe('1:spelling_accepted');
    expect(markL(sa(['(son) mari']), 'son marri')).toBe('1:spelling_accepted');
  });

  it('exact and accent-only matches are unaffected', () => {
    expect(markL(sa(['(sa) cousine']), 'sa cousine')).toBe('1:accepted');
    expect(markL(sa(['il faisait froid']), 'il faisait froid')).toBe('1:accepted');
    expect(checkItem(sa(['(la) bibliothèque']), 'la bibliotheque', [], new Set(['bibliotheque'])).marks).toBe(1);
  });

  it('buildLexicon reads the lines, prompts, options and statements', () => {
    const lex = buildLexicon({
      id: 't', themeId: 'identities', intro: 'x', appForm: 'x', appEn: 'x',
      speakers: [{ id: 's1', label: 'Malik', voice: 'x', appAccent: 'Québec' }],
      lines: [{ speaker: 's1', text: 'Mon cousin arrive en mars.' }],
      items: [
        { ...sa(['(sa) cousine'], undefined, 'Qui vient l’été ?'), id: 't-q01' },
        { id: 't-q02', kind: 'multiple-choice-abc', marks: 1, stem: 'Il part…', options: ['en bus', 'à pied', 'en vélo'], answer: 0, appLines: [0] },
      ],
    });
    for (const w of ['cousin', 'mars', 'ete', 'bus', 'pied', 'velo']) expect(lex.has(w), w).toBe(true);
    expect(lex.has('cousine')).toBe(false);
  });

  it('checkText refuses « cousin » for « cousine » when « cousin » is in the audio', () => {
    const text: ListeningText = {
      id: 't', themeId: 'identities', intro: 'x', appForm: 'x', appEn: 'x',
      speakers: [{ id: 's1', label: 'Malik', voice: 'x', appAccent: 'Québec' }],
      lines: [{ speaker: 's1', text: 'Mon cousin reste ici, ma cousine part en mars.' }],
      items: [{ ...sa(['(sa) cousine']), id: 't-q01' }, { ...sa(['(sa) cousine']), id: 't-q02' }],
    };
    const r = checkText(text, { 't-q01': 'son cousin', 't-q02': 'sa cousinne' });
    expect(r.items.map((i) => `${i.marks}:${i.reason}`)).toEqual(['0:no_match', '1:spelling_accepted']);
  });
});

describe('rule 3 — phonetic spelling, French words only', () => {
  it('folds French spellings of the same sound together', () => {
    expect(phoneticFold('bateau')).toBe(phoneticFold('bato'));
    expect(phoneticFold('faisait')).toBe(phoneticFold('fesait'));
    expect(phoneticFold('photo')).toBe(phoneticFold('foto'));
    expect(phoneticFold('quand')).toBe(phoneticFold('kan'));
    expect(phoneticFold('garçon')).toBe(phoneticFold('garson'));
    expect(phoneticFold('mangé')).toBe(phoneticFold('manger'));
    expect(phoneticFold('fête')).not.toBe(phoneticFold('faisait'));
  });

  it('accepts honest phonetic spellings in open answers', () => {
    expect(mark(sa(['(en) bateau']), 'en bato')).toBe('1:spelling_accepted');
    expect(mark(sa(['il faisait froid']), 'il fesait froid')).toBe('1:spelling_accepted');
    expect(mark(sa(['(des) photos']), 'des fotos')).toBe('1:spelling_accepted');
    expect(mark(sa(['(un) gâteau']), 'un gato')).toBe('1:spelling_accepted');
  });

  it('never in gap-fill: the grammar must show', () => {
    expect(mark(gf(['bateau'], 'Ils traversent le lac en ___.'), 'bato').startsWith('0:')).toBe(true);
    expect(mark(gf(['faisait'], 'Il ___ froid.'), 'fesait').startsWith('0:')).toBe(true);
  });

  it('an answer written mostly in English earns nothing', () => {
    expect(isMostlyEnglish('the train')).toBe(true);
    expect(isMostlyEnglish('le train')).toBe(false);
    expect(mark(sa(['(le) train']), 'the train')).toBe('0:not_french');
    expect(mark(sa(['(le) train']), 'she takes the train')).toBe('0:not_french');
    expect(mark(sa(['trop cher']), 'because it is too expensive')).toBe('0:not_french');
  });

  it('French homographs of English words do not trip the check', () => {
    expect(isMostlyEnglish('on a mangé')).toBe(false);
    expect(isMostlyEnglish('or et argent')).toBe(false);
    expect(mark(sa(['(le) but']), 'le but')).toBe('1:accepted');
  });
});

describe('rule 4 — longer answers', () => {
  it('extra relevant words around and between the key words are fine', () => {
    expect(mark(sa(['(elle) aime (le) sport']), 'elle aime beaucoup le sport')).toBe('1:accepted');
    expect(mark(sa(['(elle) aime (le) sport']), 'elle aime vraiment beaucoup le sport')).toBe('1:accepted');
    // More than two words between key words breaks the match (the checker errs towards no mark).
    expect(mark(sa(['(elle) aime (le) sport']), 'elle aime le bon vieux football et le sport')).toBe('0:no_match');
    expect(mark(sa(['(le) train']), 'Elle prend le train tous les matins pour aller au bureau')).toBe('1:accepted');
    expect(mark(sa(['(c’est) moins cher']), 'parce que c’est moins cher que la voiture')).toBe('1:accepted');
  });

  it('the cap is the key’s longest form + 12 words', () => {
    expect(CHECKER_LIMITS.extraWordsAllowed).toBe(12);
    expect(exceedsLengthCap(14, ['le train'])).toBe(false);
    expect(exceedsLengthCap(15, ['le train'])).toBe(true);
    expect(exceedsLengthCap(16, ['(le) prix + (la) distance / le kilométrage'])).toBe(false);
    const item = sa(['(le) train']);
    expect(mark(item, `le train ${'et '.repeat(12).trim()}`)).toBe('1:accepted');
    expect(mark(item, `le train ${'et '.repeat(13).trim()}`)).toBe('0:too_long');
  });

  it('a transcript dump is too long even though it contains the answer', () => {
    const dump =
      'Bonjour à tous, aujourd’hui Léa nous parle de son trajet. Elle habite à Lyon et chaque matin elle prend le train, ' +
      'parfois le bus quand il pleut, et elle arrive au bureau vers huit heures et demie.';
    expect(mark(sa(['(le) train']), dump)).toBe('0:too_long');
  });

  it('the key buried in a contradicting sentence is not accepted', () => {
    const item = sa(['(le) train'], ['bus']);
    expect(mark(item, 'elle ne prend pas le train, elle prend le bus')).toBe('0:shifts_meaning');
    expect(mark(sa(['(le) train']), 'pas le train mais la voiture')).toBe('0:shifts_meaning');
  });

  it('gap-fill takes at most three words', () => {
    const item = gf(['à la gare'], 'Ils se retrouvent ___ à midi.');
    expect(mark(item, 'à la gare')).toBe('1:accepted');
    expect(mark(item, 'à la gare centrale')).toBe('0:too_long');
    expect(mark(item, 'la gare')).toBe('0:grammar_gap');
  });
});

describe('rule 5 — option items', () => {
  const who: WhoSaysWhatItem = { id: 't-q03', kind: 'who-says-what', marks: 1, statement: 'Il préfère la montagne.', answer: 's2', appLines: [0] };
  const speakers = [
    { id: 's1', label: 'Malik', voice: 'x', appAccent: 'Québec' },
    { id: 's2', label: 'Chloé', voice: 'y', appAccent: 'Belgique' },
  ];
  const mc: MultipleChoiceItem = { id: 't-q04', kind: 'multiple-choice-abc', marks: 1, stem: 'Le festival a lieu…', options: ['en été', 'en hiver', 'au printemps'], answer: 1, appLines: [0] };
  const five: ChooseTrueItem = { id: 't-q05', kind: 'choose-n-true', marks: 5, statements: Array.from({ length: 10 }, (_, i) => `Affirmation ${i}`), answer: [0, 2, 4, 6, 8], appLines: [0] };

  it('who-says-what: exact speaker or both; the model names the speaker', () => {
    expect(checkItem(who, 's2', speakers)).toMatchObject({ marks: 1, verdict: 'right', reason: 'accepted', model: 'Chloé' });
    expect(checkItem(who, 's1', speakers)).toMatchObject({ marks: 0, verdict: 'wrong', reason: 'no_match' });
    expect(checkItem(who, 'both', speakers).marks).toBe(0);
    expect(checkItem({ ...who, answer: 'both' }, 'both').model).toBe('les deux');
    expect(checkItem(who, null).reason).toBe('blank');
  });

  it('multiple choice: one value, exact', () => {
    expect(checkItem(mc, 1)).toMatchObject({ marks: 1, reason: 'accepted', model: 'B — en hiver' });
    expect(checkItem(mc, 0)).toMatchObject({ marks: 0, reason: 'no_match' });
    expect(checkItem(mc, 2).marks).toBe(0);
    expect(checkItem(mc, null).reason).toBe('blank');
    expect(() => checkItem(mc, [1])).toThrow(TypeError);
  });

  it('choose-n-true: one mark per true pick', () => {
    expect(checkItem(five, [0, 2, 4, 6, 8])).toMatchObject({ marks: 5, verdict: 'right', reason: 'accepted', model: 'A, C, E, G, I' });
    expect(checkItem(five, [0, 2, 4, 1, 3])).toMatchObject({ marks: 3, max: 5, verdict: 'partly', reason: 'incomplete' });
    expect(checkItem(five, [1, 3, 5, 7, 9])).toMatchObject({ marks: 0, verdict: 'wrong', reason: 'no_match' });
  });

  it('choose-n-true: only the first `marks` distinct picks count', () => {
    expect(checkItem(five, [1, 3, 5, 7, 9, 0, 2, 4, 6, 8]).marks).toBe(0);
    expect(checkItem(five, [0, 0, 0, 2, 2]).marks).toBe(2);
    expect(checkItem(five, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).marks).toBe(3);
  });

  it('blank and wrongly typed responses', () => {
    expect(checkItem(five, []).reason).toBe('blank');
    expect(checkItem(five, null).reason).toBe('blank');
    expect(() => checkItem(five, 3)).toThrow(TypeError);
    expect(() => checkItem(who, 1)).toThrow(TypeError);
    expect(() => checkItem(sa(['train']), 1)).toThrow(TypeError);
  });
});

describe('adversarial answers', () => {
  const item = sa(['(le) train']);

  it('empty, whitespace and punctuation-only answers are blank', () => {
    for (const a of [null, '', '   ', '?!…', '« » — .']) expect(mark(item, a)).toBe('0:blank');
  });

  it('« 2 » vs « deux », and elision « l’école » vs « école »', () => {
    expect(mark(sa(['deux heures']), '2 heures')).toBe('1:accepted');
    expect(mark(sa(['(à) l’école']), 'école')).toBe('1:accepted');
    expect(mark(sa(['école']), "l'école")).toBe('1:accepted');
    expect(mark(gf(['l’école'], 'Il va à ___.'), 'école')).toBe('0:grammar_gap');
    expect(mark(gf(['l’école'], 'Il va à ___.'), "l'ecole")).toBe('1:spelling_accepted');
  });

  it('gap-fill homophones that change the grammar are wrong (a/à, est/et, ces/ses)', () => {
    expect(mark(gf(['à'], 'Il habite ___ Genève.'), 'a').startsWith('0:')).toBe(true);
    expect(mark(gf(['est'], 'Le musée ___ fermé.'), 'et').startsWith('0:')).toBe(true);
    expect(mark(gf(['où'], 'Elle ne sait pas ___ aller.'), 'ou')).toBe('0:grammar_gap');
    expect(mark(gf(['là'], 'Il est ___ depuis midi.'), 'la')).toBe('0:grammar_gap');
    expect(mark(gf(['préférée'], 'Sa saison ___ est l’hiver.'), 'préféré')).toBe('0:grammar_gap');
    expect(mark(gf(['ses parents'], 'Elle appelle ___ chaque soir.'), 'ces parents').startsWith('0:')).toBe(true);
    expect(mark(gf(['ses parents'], 'Elle appelle ___ chaque soir.'), 'ses parents')).toBe('1:accepted');
  });

  it('a reject word that appears exactly as a key word does not cancel a right answer', () => {
    expect(mark(sa(['(la) gare + (le) train'], ['le train de nuit']), 'le train à la gare')).toBe('1:accepted');
  });

  it('negation detection', () => {
    expect(hasNegation(tokenise("je n'en veux plus"))).toBe(true);
    expect(hasNegation(tokenise('il y a plus de monde'))).toBe(false);
    expect(hasNegation(tokenise('sans voiture'))).toBe(false);
    expect(hasNegation(tokenise('le train'))).toBe(false);
  });
});

describe('review fixes: sans, spoken negation, proper nouns, inflected text words', () => {
  it('« sans » is not a negation that shifts the meaning', () => {
    expect(mark(sa(['(il a) plu']), 'il a plu sans arrêt toute la journée')).toBe('1:accepted');
    expect(mark(sa(['sans voiture']), 'elle vit sans voiture')).toBe('1:accepted');
    expect(mark(sa(['(elle) aime (le) sport']), 'elle aime le sport sans hésiter')).toBe('1:accepted');
  });

  it('spoken negation without « ne » shifts the meaning when the key lacks it', () => {
    expect(hasSpokenNegation(tokenise('elle va plus au club'))).toBe(true);
    expect(hasSpokenNegation(tokenise('il veut plus le voir'))).toBe(true);
    expect(hasSpokenNegation(tokenise('on voit personne'))).toBe(true);
    expect(hasSpokenNegation(tokenise('il en veut plus'))).toBe(true);
    expect(mark(sa(['(elle) va au club']), 'elle va plus au club')).toBe('0:shifts_meaning');
    expect(mark(sa(['(il) fait (du) sport']), 'il fait jamais de sport')).toBe('0:shifts_meaning');
  });

  it('comparatives and « plus de / tard / le plus » are not negation', () => {
    for (const x of ['il y a plus de monde', 'il part plus tard', 'de plus en plus cher', 'elle est le plus rapide',
      'c’est plus cher', 'il est plus grand', 'il va plus vite', 'une personne', 'personne ne vient']) {
      expect(hasSpokenNegation(tokenise(x)), x).toBe(false);
    }
    expect(mark(sa(['(c’est) plus cher']), 'c’est plus cher que le bus')).toBe('1:accepted');
    expect(mark(sa(['(elle) travaille plus']), 'elle travaille plus')).toBe('1:accepted');
    expect(mark(sa(['(il) va plus loin']), 'il va plus loin à vélo')).toBe('1:accepted');
  });

  it('a capitalised key word (a name) gets no fuzzy or phonetic match; accents may still be left out', () => {
    expect(mark(sa(['(en) Islande']), 'en Irlande')).toBe('0:no_match');
    expect(mark(sa(['(en) Islande']), 'en islande')).toBe('1:accepted');
    expect(mark(sa(['(à) Genève']), 'a geneve')).toBe('1:spelling_accepted');
    expect(mark(sa(['(à) Genève']), 'à Genèv')).toBe('0:no_match');
    expect(mark(sa(['(la fille d’)Hélène']), 'la fille d’Hélène')).toBe('1:accepted');
    expect(mark(sa(['(la fille d’)Hélène']), 'la fille d’Elène')).toBe('0:no_match');
    expect(mark(gf(['Montréal'], 'Elle habite à ___.'), 'Montreal')).toBe('1:spelling_accepted');
  });

  it('inflections: a text word that is the key word with another ending is not a different word', () => {
    expect(isInflectionOf('organise', 'organiser')).toBe(true);
    expect(isInflectionOf('heure', 'heures')).toBe(true);
    expect(isInflectionOf('danse', 'dansait')).toBe(true);
    expect(isInflectionOf('blessee', 'blesse')).toBe(true);
    expect(isInflectionOf('cousin', 'cousine')).toBe(false);
    expect(isInflectionOf('petits', 'petites')).toBe(false);
    expect(isInflectionOf('mars', 'mari')).toBe(false);
    expect(isInflectionOf('mer', 'mere')).toBe(false);
  });

  it('the lexicon guard lets inflected key words through and still refuses other words', () => {
    const lexicon = new Set(['organise', 'organiser', 'danse', 'danser', 'heure', 'cousin', 'cousine', 'mars', 'mari', 'grand', 'pere']);
    const markL = (item: ShortAnswerItem | GapFillItem, a: string) => {
      const r = checkItem(item, a, [], lexicon);
      return `${r.marks}:${r.reason}`;
    };
    expect(markL(sa(['(il) organiser (le) voyage']), 'il organise le voyage')).toBe('1:spelling_accepted');
    expect(markL(sa(['(son grand-père) danser']), 'son grand-père danse')).toBe('1:spelling_accepted');
    expect(markL(sa(['(sa) cousine']), 'sa cousin')).toBe('0:no_match');
    expect(markL(sa(['(son) mari']), 'son mars')).toBe('0:no_match');
  });

  it('gap-fill: accents left out of the key word pass even though it is in the lexicon', () => {
    const lexicon = new Set(['annee', 'previsibilite', 'deuxieme', 'a']);
    const markL = (item: GapFillItem, a: string) => {
      const r = checkItem(item, a, [], lexicon);
      return `${r.marks}:${r.reason}`;
    };
    expect(markL(gf(['année'], 'Une ___ difficile.'), 'annee')).toBe('1:spelling_accepted');
    expect(markL(gf(['prévisibilité'], 'Le manque de ___ inquiète.'), 'previsibilite')).toBe('1:spelling_accepted');
    expect(markL(gf(['deuxième'], 'La ___ étape.'), 'deuxieme')).toBe('1:spelling_accepted');
    expect(markL(gf(['à'], 'Il habite ___ Genève.'), 'a').startsWith('0:')).toBe(true);
  });
});

describe('checkText / checkSet', () => {
  const text = (id: string): ListeningText => ({
    id,
    themeId: 'identities',
    intro: 'Vous allez entendre une conversation.',
    appForm: 'conversation',
    speakers: [
      { id: 's1', label: 'Malik', voice: 'x', appAccent: 'Québec' },
      { id: 's2', label: 'Chloé', voice: 'y', appAccent: 'Suisse romande' },
    ],
    lines: [{ speaker: 's1', text: 'Bonjour.' }],
    items: [
      { ...sa(['(le) train']), id: `${id}-q01` },
      { id: `${id}-q02`, kind: 'who-says-what', marks: 1, statement: 'Elle aime le ski.', answer: 's2', appLines: [0] },
      { id: `${id}-q03`, kind: 'choose-n-true', marks: 5, statements: Array.from({ length: 10 }, (_, i) => `A${i}`), answer: [0, 1, 2, 3, 4], appLines: [0] },
    ],
    appEn: 'test',
  });

  it('totals a text; a missing response is blank', () => {
    const r = checkText(text('t1'), { 't1-q01': 'le train', 't1-q03': [0, 1, 9] });
    expect(r.items.map((i) => i.reason)).toEqual(['accepted', 'blank', 'incomplete']);
    expect([r.marks, r.max]).toEqual([3, 7]);
    expect(r.items[1].model).toBe('Chloé');
  });

  it('totals a set', () => {
    const set: ListeningSet = { id: 'l2-sl-9', level: 'SL', texts: [text('a'), text('b'), text('c')] };
    const r = checkSet(set, { 'a-q01': 'train', 'b-q02': 's2', 'c-q03': [0, 1, 2, 3, 4] });
    expect(r.texts.map((t) => t.marks)).toEqual([1, 1, 5]);
    expect([r.marks, r.max]).toEqual([7, 21]);
  });
});

describe('rule coverage', () => {
  it('every LISTENING_MARKING_RULES entry has at least one exported implementation', () => {
    const indexes = LISTENING_MARKING_RULES.rules.map((_, i) => String(i));
    expect(Object.keys(RULE_IMPLEMENTATIONS).sort()).toEqual(indexes);
    const exported = new Set<unknown>(Object.values(checker));
    for (const fns of Object.values(RULE_IMPLEMENTATIONS)) {
      expect(fns.length).toBeGreaterThan(0);
      for (const fn of fns) expect(exported.has(fn), fn.name).toBe(true);
    }
  });
});
