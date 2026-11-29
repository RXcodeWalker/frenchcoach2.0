import { describe, expect, it } from 'vitest';
import { findVerb } from '../../../data/verbs';
import { conjugate, subjectsFor } from '../../../domain/conjugation/conjugate';
import { FORMS } from '../../../domain/conjugation/types';
import { formsForLevel } from '../forms';
import {
  availableModes, buildHearSpell, buildHearTense, buildPairs, canStart, drillSubjects, pickQuestion, questionKey, seededRandom, slipId,
  type Capabilities, type Question, type Setup,
} from '../drill';
import { phraseSoundKey } from '../sound';

const ALL_CAPS: Capabilities = { say: true, hear: true };
const setup = (over: Partial<Setup> = {}): Setup => ({
  mode: 'type', level: 'A2', forms: formsForLevel('A2'), pool: 'all', focus: 'any', ...over,
});

describe('which pairs a setup draws from', () => {
  it('grows with the level and respects the tenses', () => {
    const a1 = buildPairs(setup({ level: 'A1', forms: ['present'] }), new Set());
    const b2 = buildPairs(setup({ level: 'B2', forms: ['present'] }), new Set());
    expect(a1.length).toBeGreaterThan(80);
    expect(b2.length).toBeGreaterThan(a1.length * 4);
    expect(a1.every(p => p.form === 'present' && p.verb.level === 'A1')).toBe(true);
  });

  it('filters by family', () => {
    const irr = buildPairs(setup({ pool: 'irregular', forms: ['present'], level: 'B2' }), new Set());
    expect(irr.every(p => p.verb.tags.includes('irregular'))).toBe(true);
    const etre = buildPairs(setup({ pool: 'etre', forms: ['passe-compose'], level: 'B2' }), new Set());
    expect(etre.length).toBeGreaterThan(15);
    expect(etre.every(p => p.verb.aux !== 'avoir' && !p.verb.reflexive)).toBe(true);
    const refl = buildPairs(setup({ pool: 'reflexive', forms: ['present'], level: 'B2' }), new Set());
    expect(refl.every(p => p.verb.reflexive)).toBe(true);
  });

  it('leaves out a form a verb does not have', () => {
    const pairs = buildPairs(setup({ forms: ['imperatif'], level: 'B2' }), new Set());
    expect(pairs.some(p => p.verb.inf === 'pouvoir')).toBe(false);
    expect(pairs.some(p => p.verb.inf === 'falloir')).toBe(false);
  });

  it('"my slips" draws only the saved pairs, from any level', () => {
    const slips = new Set([slipId('manger', 'present'), slipId('être', 'subjonctif'), slipId('nope', 'present'), slipId('manger', 'bogus' as never)]);
    const pairs = buildPairs(setup({ focus: 'slips', level: 'A1' }), slips);
    expect(pairs.map(p => `${p.verb.inf}|${p.form}`).sort()).toEqual(['manger|present', 'être|subjonctif']);
  });

  it('needs enough pairs and at least one tense', () => {
    expect(canStart(setup({ forms: [] }), [])).toBe(false);
    const pairs = buildPairs(setup(), new Set());
    expect(canStart(setup(), pairs)).toBe(true);
    expect(canStart(setup({ focus: 'slips' }), pairs.slice(0, 2))).toBe(false);
    expect(canStart(setup({ focus: 'slips' }), pairs.slice(0, 3))).toBe(true);
  });
});

describe('subjects', () => {
  it('the passé simple is third person only', () => {
    expect(drillSubjects(findVerb('être')!, 'passe-simple')).toEqual(['il', 'elle', 'on', 'ils', 'elles']);
  });
  it('a participle has none, an imperative three, an impersonal verb one', () => {
    expect(drillSubjects(findVerb('manger')!, 'participe-passe')).toEqual([null]);
    expect(drillSubjects(findVerb('manger')!, 'imperatif')).toEqual(['tu', 'nous', 'vous']);
    expect(drillSubjects(findVerb('pleuvoir')!, 'present')).toEqual(['il']);
  });
});

describe('ways of answering', () => {
  it('follows the mode and what the device can do', () => {
    expect(availableModes(setup({ mode: 'type' }), ALL_CAPS)).toEqual(['type']);
    expect(availableModes(setup({ mode: 'say' }), ALL_CAPS)).toEqual(['say']);
    expect(availableModes(setup({ mode: 'say' }), { say: false, hear: true })).toEqual(['type']);
    expect(availableModes(setup({ mode: 'hear' }), { say: true, hear: false })).toEqual(['type']);
    expect(availableModes(setup({ mode: 'hear' }), ALL_CAPS)).toEqual(['hear-spell', 'hear-tense']);
    expect(availableModes(setup({ mode: 'hear', forms: ['present', 'imparfait'] }), ALL_CAPS)).toEqual(['hear-spell']);
    expect(availableModes(setup({ mode: 'mixed' }), ALL_CAPS)).toEqual(['type', 'say', 'hear-spell', 'hear-tense']);
    expect(availableModes(setup({ mode: 'mixed' }), { say: false, hear: false })).toEqual(['type']);
  });
});

describe('the endless stream of questions', () => {
  const s = setup({ mode: 'mixed' });
  const pairs = buildPairs(s, new Set());
  const draw = (n: number, seed: number, slips: ReadonlySet<string> = new Set()): Question[] => {
    const random = seededRandom(seed);
    const recent: string[] = [];
    const out: Question[] = [];
    for (let i = 0; i < n; i++) {
      const q = pickQuestion(s, pairs, { slips, recent, caps: ALL_CAPS }, random)!;
      recent.push(questionKey(q));
      out.push(q);
    }
    return out;
  };

  it('is the same for the same seed and different for another', () => {
    expect(draw(40, 7)).toEqual(draw(40, 7));
    expect(draw(40, 7)).not.toEqual(draw(40, 8));
  });

  it('every question has a real answer', () => {
    for (const q of draw(600, 3)) {
      const v = findVerb(q.inf)!;
      expect(conjugate(v, q.form, q.subject), questionKey(q)).not.toBeNull();
    }
  });

  it('never asks the same verb twice running, and rarely repeats one lately', () => {
    const qs = draw(400, 11);
    for (let i = 1; i < qs.length; i++) expect(qs[i].inf).not.toBe(qs[i - 1].inf);
    const lately = qs.slice(8).filter((q, i) => qs.slice(i, i + 8).some(p => p.inf === q.inf));
    expect(lately.length).toBeLessThan(qs.length * 0.12);
  });

  it('covers many verbs, every tense chosen and every way of answering', () => {
    const qs = draw(1200, 5);
    expect(new Set(qs.map(q => q.inf)).size).toBeGreaterThan(200);
    expect(new Set(qs.map(q => q.form)).size).toBe(s.forms.length);
    expect(new Set(qs.map(q => q.mode))).toEqual(new Set(['type', 'say', 'hear-spell', 'hear-tense']));
  });

  it('makes a slip several times as likely', () => {
    const target = slipId('manger', 'present');
    const base = draw(3000, 21).filter(q => q.inf === 'manger' && q.form === 'present').length;
    const boosted = draw(3000, 21, new Set([target])).filter(q => q.inf === 'manger' && q.form === 'present').length;
    expect(boosted).toBeGreaterThan(Math.max(base * 2, 3));
  });

  it('asks the passé simple only in the third person', () => {
    const only = setup({ forms: ['passe-simple'], level: 'B2' });
    const random = seededRandom(2);
    for (let i = 0; i < 200; i++) {
      const q = pickQuestion(only, buildPairs(only, new Set()), { slips: new Set(), recent: [], caps: ALL_CAPS }, random)!;
      expect(['il', 'elle', 'on', 'ils', 'elles']).toContain(q.subject);
    }
  });
});

const tables = new Map<string, Map<string, string>>();
/** phrase → sound key, for every form of a verb (every subject, even the ones not drilled). */
function soundTable(inf: string): Map<string, string> {
  let t = tables.get(inf);
  if (t) return t;
  t = new Map();
  const verb = findVerb(inf)!;
  for (const f of FORMS) {
    const subs = f === 'participe-passe' || f === 'participe-present' ? [null] : subjectsFor(verb, f);
    for (const s of subs) {
      const c = conjugate(verb, f, s);
      if (c) t.set(c.phrase, phraseSoundKey(s, c.answer));
    }
  }
  tables.set(inf, t);
  return t;
}

describe('"hear it and pick it" is always fair', () => {
  const hearSetup = setup({ mode: 'hear', level: 'B2', forms: formsForLevel('B2') });
  const pairs = buildPairs(hearSetup, new Set());

  it('offers four choices that sound different, one of them right', () => {
    const random = seededRandom(99);
    let spell = 0;
    for (let i = 0; i < 1500; i++) {
      const pair = pairs[Math.floor(random() * pairs.length)];
      const subjects = drillSubjects(pair.verb, pair.form);
      const subject = subjects[Math.floor(random() * subjects.length)];
      const hear = buildHearSpell(pair.verb, pair.form, subject, random);
      if (!hear) continue;
      spell++;
      expect(hear.options).toHaveLength(4);
      expect(hear.options.map(o => o.id)).toContain(hear.correctId);
      expect(new Set(hear.options.map(o => o.id)).size).toBe(4);
      // the sound of each *spelling*, as it is said with its own subject, must be distinct
      const table = soundTable(pair.verb.inf);
      const keys = new Set(hear.options.map(o => {
        const key = table.get(o.id);
        if (!key) throw new Error(`${o.id} is not a form of ${pair.verb.inf}`);
        return key;
      }));
      expect(keys.size, `${pair.verb.inf}: ${hear.options.map(o => o.id).join(' / ')}`).toBe(4);
    }
    expect(spell).toBeGreaterThan(1000);
  });

  it('asks "which tense" only when exactly one offered tense fits', () => {
    const random = seededRandom(123);
    let asked = 0;
    for (let i = 0; i < 1500; i++) {
      const pair = pairs[Math.floor(random() * pairs.length)];
      const subjects = drillSubjects(pair.verb, pair.form);
      const subject = subjects[Math.floor(random() * subjects.length)];
      const hear = buildHearTense(pair.verb, pair.form, subject, hearSetup.forms, random);
      if (!hear) continue;
      asked++;
      expect(hear.options.length).toBeGreaterThanOrEqual(3);
      expect(hear.options.map(o => o.id)).toContain(hear.correctId);
      const correct = conjugate(pair.verb, pair.form, subject)!;
      const key = phraseSoundKey(subject, correct.answer);
      for (const o of hear.options) {
        if (o.id === hear.correctId) continue;
        const other = conjugate(pair.verb, o.id as never, subject)!;
        expect(phraseSoundKey(subject, other.answer), `${pair.verb.inf} ${subject}: ${pair.form} vs ${o.id}`).not.toBe(key);
      }
    }
    expect(asked).toBeGreaterThan(600);
  });

  it('does not ask "which tense" about an imperative, a participle or too few tenses', () => {
    const v = findVerb('parler')!;
    expect(buildHearTense(v, 'imperatif', 'tu', hearSetup.forms, seededRandom(1))).toBeNull();
    expect(buildHearTense(v, 'participe-passe', null, hearSetup.forms, seededRandom(1))).toBeNull();
    expect(buildHearTense(v, 'present', 'je', ['present', 'imparfait'], seededRandom(1))).toBeNull();
  });
});
