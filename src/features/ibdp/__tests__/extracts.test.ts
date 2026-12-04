import { describe, expect, it } from 'vitest';
import { DEMO_EXTRACTS, DEMO_WORKS, wordCount as demoWordCount } from '../../../data/ibdp/demoExtracts';
import { DEMO_LIBRARY } from '../demoLibrary';
import { MAX_TEXT_CHARS, addExtract, addWork, parseExtractLibrary, removeWork, wordCount, type IbdpExtractLibrary } from '../extracts';
import { extractTextProblem, isLibraryReady, pickTwoExtracts } from '../extractsView';

const words = (n: number) => Array.from({ length: n }, (_, i) => `m${i % 10}`).join(' ');
const lib = (): IbdpExtractLibrary => ({
  works: [{ id: 'w1', title: 'A', author: 'X' }, { id: 'w2', title: 'B', author: 'Y' }],
  extracts: [
    { id: 'e1', workId: 'w1', label: 'un', text: words(200) },
    { id: 'e2', workId: 'w1', label: 'deux', text: words(300) },
    { id: 'e3', workId: 'w2', label: 'trois', text: words(250) },
  ],
});

describe('wordCount / extractTextProblem', () => {
  it('counts tokens with a letter, ignoring bare punctuation', () => {
    expect(wordCount('Il y a — des mots, « là » !')).toBe(6);
  });
  it('accepts 150 to 450 words and says what is wrong outside that', () => {
    expect(extractTextProblem(words(150))).toBeNull();
    expect(extractTextProblem(words(450))).toBeNull();
    expect(extractTextProblem(words(149))).toMatch(/Too short: 149 words/);
    expect(extractTextProblem(words(451))).toMatch(/Too long: 451 words/);
  });
  it('refuses more than 3,000 characters even inside the word range', () => {
    const long = Array.from({ length: 160 }, () => 'abcdefghijklmnopqrst').join(' ');
    expect(long.length).toBeGreaterThan(MAX_TEXT_CHARS);
    expect(extractTextProblem(long)).toMatch(/characters/);
  });
});

describe('parseExtractLibrary (loading is lenient: only a bad record is dropped)', () => {
  it('accepts a valid library and returns it unchanged', () => {
    expect(parseExtractLibrary(lib())).toEqual(lib());
    expect(parseExtractLibrary({ works: [], extracts: [] })).toEqual({ works: [], extracts: [] });
  });
  it('a wrong shape altogether is null', () => {
    for (const bad of [null, [], 'x', 3, { works: [] }, { works: {}, extracts: [] }, { extracts: [] }]) expect(parseExtractLibrary(bad)).toBeNull();
  });
  it('drops an invalid work with its extracts but keeps the rest', () => {
    const l = lib();
    l.works[0].title = '';
    expect(parseExtractLibrary(l)).toEqual({ works: [l.works[1]], extracts: [l.extracts[2]] });
  });
  it('drops an invalid extract, an orphan, a duplicate id and a seventh in a work, keeping the others', () => {
    const l = lib();
    l.extracts[0].text = words(100);
    l.extracts.push({ id: 'orph', workId: 'ghost', label: '', text: words(200) }, { ...l.extracts[1] });
    for (let i = 0; i < 6; i++) l.extracts.push({ id: `x${i}`, workId: 'w2', label: '', text: words(200) });
    const out = parseExtractLibrary(l)!;
    expect(out.extracts.map((e) => e.id)).toEqual(['e2', 'e3', 'x0', 'x1', 'x2', 'x3', 'x4']);
    expect(out.works).toHaveLength(2);
  });
  it('drops a third work and over-long titles and authors', () => {
    const l = lib();
    l.works.push({ id: 'w3', title: 'C', author: 'Z' });
    expect(parseExtractLibrary(l)!.works).toHaveLength(2);
    const m = lib();
    m.works[1].author = 'x'.repeat(81);
    expect(parseExtractLibrary(m)!.works.map((w) => w.id)).toEqual(['w1']);
  });
});

describe('edits stay strict', () => {
  it('addExtract refuses a seventh extract and a text outside the limits', () => {
    let l: IbdpExtractLibrary | null = { works: lib().works, extracts: [] };
    for (let i = 0; i < 6; i++) l = addExtract(l, { id: `e${i}`, workId: 'w1', label: '', text: words(200) });
    expect(l?.extracts).toHaveLength(6);
    expect(addExtract(l, { id: 'e9', workId: 'w1', label: '', text: words(200) })).toBeNull();
    expect(addExtract(lib(), { id: 'e9', workId: 'w1', label: '', text: words(10) })).toBeNull();
  });
});

describe('edits', () => {
  it('addWork trims, caps at two, and addExtract needs a known work', () => {
    let l = addWork(null, { id: 'a', title: '  Titre ', author: ' Auteur ' });
    expect(l?.works[0]).toEqual({ id: 'a', title: 'Titre', author: 'Auteur' });
    expect(addExtract(null, { id: 'e', workId: 'a', label: '', text: words(200) })).toBeNull();
    l = addExtract(l, { id: 'e', workId: 'a', label: ' x ', text: `\r\n${words(200)}\r\n` });
    expect(l?.extracts[0].label).toBe('x');
    expect(l?.extracts[0].text).toBe(words(200));
    l = addWork(l, { id: 'b', title: 'B', author: 'B' });
    expect(addWork(l, { id: 'c', title: 'C', author: 'C' })).toBeNull();
  });
  it('removeWork drops its extracts; isLibraryReady needs two works with an extract each', () => {
    expect(isLibraryReady(lib())).toBe(true);
    expect(isLibraryReady(null)).toBe(false);
    const dropped = removeWork(lib(), 'w2')!;
    expect(dropped.extracts.every((e) => e.workId === 'w1')).toBe(true);
    expect(isLibraryReady(dropped)).toBe(false);
    expect(isLibraryReady({ ...lib(), extracts: lib().extracts.filter((e) => e.workId === 'w1') })).toBe(false);
  });
});

describe('pickTwoExtracts', () => {
  it('always gives one extract from each work, whatever the dice', () => {
    for (let i = 0; i < 40; i++) {
      const [a, b] = pickTwoExtracts(lib());
      expect([a.workId, b.workId].sort()).toEqual(['w1', 'w2']);
      expect(a.title).toBe(a.workId === 'w1' ? 'A' : 'B');
    }
  });
  it('is deterministic for a fixed rng and refuses an unready library', () => {
    expect(pickTwoExtracts(lib(), () => 0).map((c) => c.id)).toEqual(['e1', 'e3']);
    expect(() => pickTwoExtracts({ works: lib().works, extracts: [] })).toThrow();
  });
});

describe('the demo library', () => {
  it('counts words exactly as the demo module does', () => {
    for (const e of DEMO_EXTRACTS) expect(wordCount(e.text)).toBe(demoWordCount(e.text));
    expect(wordCount('Il y a — des mots, « là » !')).toBe(demoWordCount('Il y a — des mots, « là » !'));
  });
  it('is two works with two extracts each and is itself a valid library', () => {
    expect(DEMO_LIBRARY.works).toHaveLength(DEMO_WORKS.length);
    expect(DEMO_LIBRARY.extracts).toHaveLength(DEMO_EXTRACTS.length);
    expect(parseExtractLibrary(DEMO_LIBRARY)).not.toBeNull();
    expect(isLibraryReady(DEMO_LIBRARY)).toBe(true);
  });
});
