import { describe, expect, it } from 'vitest';
import { RULES, RULES_BY_ID, breaksRule, matchEnding, matchedEnding, ruleOf, slug } from '../../../domain/gender/rules';
import { NOUNS, TWINS } from '..';

/**
 * The bank is checked twice, so a wrong gender or a wrong rule shows up as a
 * disagreement: the rule says one thing, a hand-written list of the exceptions
 * says another. Nothing here reads an outside table.
 */
const EXPECTED_EXCEPTIONS: Record<string, string[]> = {
  age: ['image', 'page', 'plage', 'cage', 'nage', 'rage'],
  ment: ['jument'],
  eau: ['eau', 'peau'],
  ain: ['main'],
  in: ['fin'],
  eme: ['crème'],
  ot: ['dot'],
  on: ['chanson', 'leçon', 'boisson', 'façon', 'prison', 'cloison'],
  aire: ['affaire', 'grammaire', 'paire'],
  tion: ['bastion'],
  te: ['côté', 'invité', 'comté', 'pâté', 'traité', 'député', 'comité'],
  ee: ['lycée', 'musée', 'trophée', 'mausolée'],
  ie: ['parapluie', 'incendie', 'foie', 'génie', 'sosie'],
  ure: ['murmure', 'augure'],
  ette: ['squelette'],
  ance: ['silence'],
  ine: ['magazine', 'trampoline'],
  ude: ['prélude', 'interlude'],
  ade: ['stade', 'grade', 'jade'],
  elle: ['violoncelle'],
  iere: ['cimetière'],
  ille: ['gorille', 'mille', 'vaudeville'],
  ere: ['père', 'frère', 'mystère', 'caractère', 'cratère', 'hémisphère'],
  ique: ['pique-nique', 'moustique', 'graphique', 'plastique', 'tropique'],
  'country-e': ['Mexique', 'Cambodge', 'Mozambique'],
};

const followers = (rule: string) => NOUNS.filter(n => ruleOf(n)?.id === rule && !breaksRule(n));
const breakers = (rule: string) => NOUNS.filter(n => ruleOf(n)?.id === rule && breaksRule(n));

describe('the rule table', () => {
  it('has unique ids and well-formed rules', () => {
    expect(new Set(RULES.map(r => r.id)).size).toBe(RULES.length);
    for (const r of RULES) {
      expect(r.tip.length, r.id).toBeGreaterThan(20);
      expect(r.label, r.id).toBeTruthy();
      if (r.kind === 'ending') {
        expect(r.endings.length, r.id).toBeGreaterThan(0);
        for (const e of r.endings) expect(e, r.id).toBe(e.toLowerCase());
      } else {
        expect(r.endings, r.id).toEqual([]);
        expect(r.gender, r.id).not.toBeNull();
      }
      expect(r.gender === null, `${r.id}: only a mixed rule predicts nothing`).toBe(r.strength === 'mixed');
    }
  });

  it('prefers the longest ending', () => {
    expect(matchEnding('maison')?.id).toBe('aison');
    expect(matchEnding('ballon')?.id).toBe('on');
    expect(matchEnding('avion')?.id).toBe('ion');
    expect(matchEnding('question')?.id).toBe('tion');
    expect(matchEnding('rivière')?.id).toBe('iere');
    expect(matchEnding('mère')?.id).toBe('ere');
    expect(matchEnding('pain')?.id).toBe('ain');
    expect(matchEnding('jardin')?.id).toBe('in');
    expect(matchEnding('table')).toBeUndefined();
    expect(matchedEnding('question', RULES_BY_ID.get('tion')!)).toBe('tion');
    expect(matchedEnding('télévision', RULES_BY_ID.get('tion')!)).toBe('sion');
  });
});

describe('the noun bank', () => {
  it('has unique permanent ids that are the slug of the word', () => {
    expect(new Set(NOUNS.map(n => n.id)).size).toBe(NOUNS.length);
    for (const n of NOUNS) {
      expect(n.id, n.fr).toBe(slug(n.fr));
      expect(n.id, n.fr).toMatch(/^[a-z0-9-]+$/);
    }
    expect(slug('sœur')).toBe('soeur');
    expect(slug('pique-nique')).toBe('pique-nique');
  });

  it('gives every noun a meaning, a gender and a level, and no stray article', () => {
    for (const n of NOUNS) {
      expect(n.en.length, n.fr).toBeGreaterThan(1);
      expect(['m', 'f']).toContain(n.gender);
      expect(['A1', 'A2', 'B1']).toContain(n.level);
      expect(n.fr, n.fr).not.toMatch(/^(le|la|les|l'|un|une)\s/i);
      expect(n.fr, n.fr).not.toMatch(/\s/);
    }
  });

  it('has enough at every level for a round', () => {
    for (const level of ['A1', 'A2', 'B1'] as const) expect(NOUNS.filter(n => n.level === level).length, level).toBeGreaterThan(80);
    expect(NOUNS.length).toBeGreaterThan(500);
  });

  it('never repeats a word', () => {
    expect(new Set(NOUNS.map(n => n.fr.toLowerCase())).size).toBe(NOUNS.length);
  });

  it('points every override at a meaning rule or "none", and "none" really has no ending rule', () => {
    for (const n of NOUNS) {
      if (!n.rule) {
        expect(matchEnding(n.fr), `${n.fr} needs an ending rule`).toBeDefined();
      } else if (n.rule === 'none') {
        expect(matchEnding(n.fr), `${n.fr} is marked "none" but ends like a rule`).toBeUndefined();
      } else {
        expect(RULES_BY_ID.get(n.rule)?.kind, `${n.fr} → ${n.rule}`).toBe('meaning');
      }
    }
  });

  it('keeps countries to "en" and "au" phrases that agree with the gender', () => {
    const countries = NOUNS.filter(n => n.rule?.startsWith('country'));
    expect(countries.length).toBeGreaterThan(20);
    for (const n of countries) {
      expect(n.say, n.fr).toBe(`${n.gender === 'f' ? 'en' : 'au'} ${n.fr}`);
      expect(n.fr[0], n.fr).toBe(n.fr[0].toUpperCase());
    }
  });

  it('knows the h-words need no elision handling, because it only ever says un/une', () => {
    for (const n of NOUNS.filter(x => !x.say)) expect(n.fr.startsWith("l'")).toBe(false);
  });
});

describe('rules against the bank', () => {
  it.each(RULES.filter(r => r.gender !== null).map(r => [r.id]))('%s: the exceptions found are exactly the exceptions expected', id => {
    const found = breakers(id).map(n => n.fr).sort();
    const expected = [...(EXPECTED_EXCEPTIONS[id] ?? [])].sort();
    expect(found).toEqual(expected);
  });

  it.each(RULES.map(r => [r.id]))('%s has words to learn from', id => {
    const rule = RULES_BY_ID.get(id)!;
    const all = NOUNS.filter(n => ruleOf(n)?.id === id);
    expect(all.length, id).toBeGreaterThanOrEqual(3);
    if (rule.gender) expect(followers(id).length, id).toBeGreaterThanOrEqual(3);
  });

  it('labels each rule honestly: solid has no exception, rough has several, mixed has both genders', () => {
    for (const r of RULES) {
      const ex = breakers(r.id).length;
      if (r.strength === 'solid') expect(ex, `${r.id} is solid`).toBe(0);
      if (r.strength === 'rough') expect(ex, `${r.id} is rough`).toBeGreaterThanOrEqual(4);
      if (r.strength === 'good') expect(ex, `${r.id} is good`).toBeLessThanOrEqual(7);
      if (r.strength === 'mixed') {
        const nouns = NOUNS.filter(n => ruleOf(n)?.id === r.id);
        expect(nouns.filter(n => n.gender === 'm').length, `${r.id} masculine`).toBeGreaterThanOrEqual(3);
        expect(nouns.filter(n => n.gender === 'f').length, `${r.id} feminine`).toBeGreaterThanOrEqual(3);
        for (const n of nouns) expect(n.why, `${n.fr} needs a reason`).toBeTruthy();
      }
    }
  });

  it('explains a famous exception it has no meaning rule for', () => {
    expect(ruleOf(NOUNS.find(n => n.fr === 'image')!)?.id).toBe('age');
    expect(breaksRule(NOUNS.find(n => n.fr === 'image')!)).toBe(true);
    expect(breaksRule(NOUNS.find(n => n.fr === 'voyage')!)).toBe(false);
    expect(breaksRule(NOUNS.find(n => n.fr === 'table')!)).toBe(false);
    expect(ruleOf(NOUNS.find(n => n.fr === 'été')!)?.id).toBe('calendar');
  });

  it('has enough rules with exceptions for a Rule-breaker round at every level', () => {
    for (const level of ['A1', 'A2', 'B1'] as const) {
      const usable = RULES.filter(r => {
        if (r.gender === null) return false;
        const pool = NOUNS.filter(n => ruleOf(n)?.id === r.id && n.level <= level);
        return pool.some(breaksRule) && pool.filter(n => !breaksRule(n)).length >= 3;
      });
      expect(usable.length, level).toBeGreaterThanOrEqual(level === 'A1' ? 8 : 14);
    }
  });
});

describe('twin words', () => {
  it('are unique, with two different meanings each', () => {
    expect(new Set(TWINS.map(t => t.id)).size).toBe(TWINS.length);
    expect(TWINS.length).toBeGreaterThanOrEqual(16);
    for (const t of TWINS) {
      expect(t.id).toBe(slug(t.fr));
      expect(t.m.length, t.fr).toBeGreaterThan(2);
      expect(t.f.length, t.fr).toBeGreaterThan(2);
      expect(t.m, t.fr).not.toBe(t.f);
    }
  });

  it('start easy', () => {
    expect(TWINS.filter(t => t.level === 'A1').length).toBeGreaterThanOrEqual(2);
    expect(TWINS.filter(t => t.level <= 'A2').length).toBeGreaterThanOrEqual(6);
  });
});
