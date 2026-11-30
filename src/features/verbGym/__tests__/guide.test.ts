import { describe, expect, it } from 'vitest';
import { findVerb } from '../../../data/verbs';
import { conjugate } from '../../../domain/conjugation/conjugate';
import { FORMS } from '../../../domain/conjugation/types';
import { ETRE_MOVERS, FUTURE_STEMS, GUIDE, SPELLING_RULES } from '../guide';
import { FORM_INFO, FORM_ORDER, formsForLevel, newFormsAt, promptSubject } from '../forms';
import { MODEL_NOTES, whyLines } from '../feedbackText';
import { modelIds } from '../../../domain/conjugation/models';
import { VERBS } from '../../../data/verbs';

const fold = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'");

describe('the tense guide cannot drift from the engine', () => {
  it('covers every form exactly once', () => {
    expect(GUIDE.map(g => g.form).sort()).toEqual([...FORMS].sort());
    expect(Object.keys(FORM_INFO).sort()).toEqual([...FORMS].sort());
    expect([...FORM_ORDER].sort()).toEqual([...FORMS].sort());
  });

  it.each(GUIDE.flatMap(g => g.examples.map(e => [`${g.form}: ${e.fr}`, g.form, e] as const)))('%s', (_n, form, e) => {
    const verb = findVerb(e.verb);
    expect(verb, e.verb).toBeDefined();
    const c = conjugate(verb!, form, e.subject);
    expect(c, `${e.verb} ${form}`).not.toBeNull();
    const forms = [c!.phrase, c!.answer, ...c!.alts].map(fold);
    expect(forms.some(f => fold(e.fr).includes(f)), `"${e.fr}" should contain ${forms.join(' | ')}`).toBe(true);
    expect(e.en.length).toBeGreaterThan(8);
  });

  it('every tense has three examples, signals and a warning', () => {
    for (const g of GUIDE) {
      expect(g.examples, g.form).toHaveLength(3);
      expect(g.signals.length, g.form).toBeGreaterThan(1);
      expect(g.watch.length, g.form).toBeGreaterThan(20);
    }
  });

  it('the être verbs are the ones the engine drills with être', () => {
    for (const m of ETRE_MOVERS) {
      const v = findVerb(m.inf)!;
      expect(['etre', 'both'], m.inf).toContain(v.aux);
    }
  });

  it('the irregular future stems are what the engine produces', () => {
    for (const { inf, stem } of FUTURE_STEMS) {
      const c = conjugate(findVerb(inf)!, 'futur-simple', inf === 'falloir' || inf === 'pleuvoir' ? 'il' : 'je')!;
      expect(c.answer.startsWith(stem), `${inf}: ${c.answer}`).toBe(true);
    }
  });

  it('the spelling rules show what the engine produces', () => {
    for (const rule of SPELLING_RULES) {
      const v = findVerb(rule.verb)!;
      for (const [form, subject, phrase] of rule.show) expect(conjugate(v, form, subject)?.phrase, `${rule.verb} ${form}`).toBe(phrase);
    }
  });
});

describe('levels and labels', () => {
  it('every level adds tenses, the last one has them all', () => {
    expect(formsForLevel('A1')).toEqual(['present', 'passe-compose', 'futur-proche', 'imperatif']);
    expect(formsForLevel('A2').length).toBeGreaterThan(formsForLevel('A1').length);
    expect(formsForLevel('B2')).toHaveLength(FORMS.length);
    expect(newFormsAt('B2')).toEqual(['futur-anterieur', 'conditionnel-passe', 'subjonctif-passe', 'passe-simple']);
  });

  it('the prompt shows que before a subjunctive, with its elision', () => {
    expect(promptSubject('subjonctif', 'tu')).toBe('que tu');
    expect(promptSubject('subjonctif', 'il')).toBe("qu'il");
    expect(promptSubject('subjonctif-passe', 'elles')).toBe("qu'elles");
    expect(promptSubject('present', 'je')).toBe('je');
    expect(promptSubject('participe-passe', null)).toBe('');
  });
});

describe('the "why" lines', () => {
  it('there is a note for every model the verb list uses', () => {
    const used = new Set(VERBS.map(v => v.model));
    for (const m of used) expect(MODEL_NOTES[m], `no note for model "${m}"`).toBeDefined();
    for (const m of Object.keys(MODEL_NOTES)) expect(modelIds(), m).toContain(m);
  });

  it('give the recipe, the family and the helper verb', () => {
    const lines = whyLines(findVerb('comprendre')!, 'passe-compose');
    expect(lines[0]).toBe(FORM_INFO['passe-compose'].recipe);
    expect(lines[1]).toMatch(/Same pattern: .*apprendre/);
    expect(whyLines(findVerb('aller')!, 'passe-compose').join(' ')).toMatch(/takes être, so the participle agrees: elle est allée/);
    expect(whyLines(findVerb('se laver')!, 'passe-compose').join(' ')).toMatch(/reflexive verb takes être/);
    expect(whyLines(findVerb('sortir')!, 'passe-compose').join(' ')).toMatch(/il est sorti.*il a sorti/);
    expect(whyLines(findVerb('manger')!, 'present').join(' ')).toMatch(/soft g/);
    expect(whyLines(findVerb('pleuvoir')!, 'present').join(' ')).toMatch(/only used with il/);
    expect(whyLines(findVerb('parler')!, 'present').length).toBe(2);
  });
});
