import { describe, expect, it } from 'vitest';
import { VERBS, VERB_LINES, parseVerbLine } from '../../../data/verbs';
import { conjugate, conjugateAll, formsFor, subjectsFor } from '../conjugate';
import { hasModel } from '../models';
import { LEVELS, type Verb } from '../types';

/**
 * Rules the grammar itself guarantees, checked over every verb in the list.
 * They catch a wrong stem in one of the hundreds of entries that no hand-written
 * table would think to look at. Where French has a genuine exception the model
 * is named in EXCEPT, so each exception is a deliberate, reviewed line.
 */

const bare = VERBS.filter(v => !v.reflexive && !v.impersonal);
const ans = (v: Verb, form: Parameters<typeof conjugate>[1], subject: Parameters<typeof conjugate>[2]) => conjugate(v, form, subject)?.answer ?? '';

describe('the verb list', () => {
  it('is large and has no duplicates', () => {
    expect(VERBS.length).toBeGreaterThan(500);
    expect(new Set(VERBS.map(v => v.inf)).size).toBe(VERBS.length);
  });

  it('covers every level generously', () => {
    for (const level of LEVELS) expect(VERBS.filter(v => v.level === level).length, level).toBeGreaterThanOrEqual(60);
    expect(VERBS.filter(v => v.level === 'A1').length).toBeGreaterThanOrEqual(100);
  });

  it('writes every line in the same shape, with a real model and a gloss', () => {
    for (const line of VERB_LINES) {
      const [inf, en, level, model, flags] = parseVerbLine(line);
      expect(inf, line).toMatch(/^[a-zàâäçéèêëîïôöùûüœ' -]+$/);
      expect(en, line).toMatch(/\S/);
      expect(en, line).not.toMatch(/\|/);
      expect(LEVELS, line).toContain(level);
      if (model) expect(hasModel(model), `${line}: unknown model`).toBe(true);
      if (flags) expect(flags, line).toMatch(/^[EABINH]+$/);
    }
  });

  it('has families to practise in every chip', () => {
    const count = (tag: string) => VERBS.filter(v => (v.tags as readonly string[]).includes(tag)).length;
    expect(count('regular-er')).toBeGreaterThan(80);
    expect(count('regular-ir')).toBeGreaterThan(30);
    expect(count('regular-re')).toBeGreaterThan(15);
    expect(count('spelling')).toBeGreaterThan(30);
    expect(count('irregular')).toBeGreaterThan(100);
    expect(count('etre')).toBeGreaterThan(15);
    expect(count('reflexive')).toBeGreaterThan(50);
  });
});

describe('every form of every verb', () => {
  it('exists for each subject and is clean text', () => {
    for (const v of VERBS) {
      for (const form of formsFor(v)) {
        const rows = form === 'participe-present' || form === 'participe-passe' ? [null] : subjectsFor(v, form);
        expect(rows.length, `${v.inf} ${form}`).toBeGreaterThan(0);
        for (const s of rows) {
          const c = conjugate(v, form, s);
          expect(c, `${v.inf} ${form} ${s}`).not.toBeNull();
          for (const text of [c!.answer, c!.phrase, ...c!.alts]) {
            expect(text, `${v.inf} ${form} ${s}`).toMatch(/^[a-zàâäçéèêëîïôöùûüœ'-]+( [a-zàâäçéèêëîïôöùûüœ'-]+)*$/);
          }
          expect(c!.alts, `${v.inf} ${form} ${s}`).not.toContain(c!.answer);
        }
      }
    }
  });

  it('keeps the imperative to tu, nous and vous', () => {
    for (const v of bare) {
      const imp = conjugateAll(v, 'imperatif');
      if (formsFor(v).includes('imperatif')) expect(imp.map(c => c.subject), v.inf).toEqual(['tu', 'nous', 'vous']);
      else expect(imp, v.inf).toEqual([]);
    }
  });

  it('is only il for an impersonal verb', () => {
    for (const v of VERBS.filter(v => v.impersonal)) {
      expect(subjectsFor(v, 'present')).toEqual(['il']);
      expect(conjugate(v, 'present', 'elle')).toBeNull();
    }
  });
});

describe('the grammar rules that hold for (nearly) every verb', () => {
  it('imparfait = the nous form of the present, without -ons, plus -ais', () => {
    for (const v of bare.filter(v => v.model !== 'être')) {
      const nous = ans(v, 'present', 'nous');
      expect(nous.endsWith('ons'), `${v.inf}: ${nous}`).toBe(true);
      const stem = nous.slice(0, -3);
      // -ger and -cer keep their soft sound before a: mangeons → mangeais, commençons → commençais
      expect(ans(v, 'imparfait', 'je'), v.inf).toBe(`${stem}ais`);
      expect(ans(v, 'imparfait', 'ils'), v.inf).toBe(`${stem}aient`);
    }
  });

  it('the conditional is the future stem plus the imparfait endings', () => {
    for (const v of bare) {
      const fut = ans(v, 'futur-simple', 'je');
      expect(fut.endsWith('rai'), `${v.inf}: ${fut}`).toBe(true);
      expect(ans(v, 'conditionnel', 'je'), v.inf).toBe(`${fut}s`);
      expect(ans(v, 'conditionnel', 'nous'), v.inf).toBe(`${ans(v, 'futur-simple', 'nous').slice(0, -3)}ions`);
    }
  });

  it('the future of every verb has the same stem in all six persons', () => {
    for (const v of bare) {
      const stem = ans(v, 'futur-simple', 'je').slice(0, -2);
      expect(ans(v, 'futur-simple', 'tu'), v.inf).toBe(`${stem}as`);
      expect(ans(v, 'futur-simple', 'il'), v.inf).toBe(`${stem}a`);
      expect(ans(v, 'futur-simple', 'nous'), v.inf).toBe(`${stem}ons`);
      expect(ans(v, 'futur-simple', 'vous'), v.inf).toBe(`${stem}ez`);
      expect(ans(v, 'futur-simple', 'ils'), v.inf).toBe(`${stem}ont`);
    }
  });

  // The verbs whose subjunctive is not built on the ils form of the present.
  const SUBJ_EXCEPT = new Set(['être', 'avoir', 'aller', 'faire', 'pouvoir', 'savoir', 'vouloir', 'valoir']);
  it('the subjunctive: ils stem + -e, -es, -e, -ent (que nous/vous = imparfait)', () => {
    for (const v of bare.filter(v => !SUBJ_EXCEPT.has(v.model))) {
      const ils = ans(v, 'present', 'ils');
      expect(ils.endsWith('ent'), `${v.inf}: ${ils}`).toBe(true);
      const stem = ils.slice(0, -3);
      expect(ans(v, 'subjonctif', 'je'), v.inf).toBe(`${stem}e`);
      expect(ans(v, 'subjonctif', 'tu'), v.inf).toBe(`${stem}es`);
      expect(ans(v, 'subjonctif', 'ils'), v.inf).toBe(`${stem}ent`);
      expect(ans(v, 'subjonctif', 'nous'), v.inf).toBe(ans(v, 'imparfait', 'nous'));
      expect(ans(v, 'subjonctif', 'vous'), v.inf).toBe(ans(v, 'imparfait', 'vous'));
    }
  });

  const IMP_EXCEPT = new Set(['être', 'avoir', 'savoir', 'vouloir']);
  it('the imperative: nous and vous are the present; tu loses its s after an -e', () => {
    for (const v of bare.filter(v => formsFor(v).includes('imperatif') && !IMP_EXCEPT.has(v.model))) {
      expect(ans(v, 'imperatif', 'nous'), v.inf).toBe(ans(v, 'present', 'nous'));
      expect(ans(v, 'imperatif', 'vous'), v.inf).toBe(ans(v, 'present', 'vous'));
      const tu = ans(v, 'imperatif', 'tu');
      const present = ans(v, 'present', 'tu');
      if (ans(v, 'present', 'je').endsWith('e')) expect(tu, v.inf).toBe(present.slice(0, -1));
      else if (v.model !== 'aller') expect(tu, v.inf).toBe(present);
    }
  });

  it('the participle of a regular verb follows its family', () => {
    for (const v of bare) {
      const pp = ans(v, 'participe-passe', null);
      if (v.model === 'er' || v.model === 'ger' || v.model === 'cer') expect(pp.endsWith('é'), `${v.inf} ${pp}`).toBe(true);
      if (v.model === 'ir') expect(pp.endsWith('i'), `${v.inf} ${pp}`).toBe(true);
      if (v.model === 're') expect(pp.endsWith('u'), `${v.inf} ${pp}`).toBe(true);
    }
  });

  it('the present participle ends in -ant (the il impersonals aside)', () => {
    for (const v of bare) {
      const prp = ans(v, 'participe-present', null);
      expect(prp.endsWith('ant'), `${v.inf} ${prp}`).toBe(true);
    }
  });

  it('the passé simple: je and tu are alike for -is, -us, -ins verbs, il ends in -t, nous in -mes', () => {
    for (const v of bare) {
      const je = ans(v, 'passe-simple', 'je');
      const il = ans(v, 'passe-simple', 'il');
      const nous = ans(v, 'passe-simple', 'nous');
      const vous = ans(v, 'passe-simple', 'vous');
      const ils = ans(v, 'passe-simple', 'ils');
      if (je.endsWith('ai')) {
        expect(il.endsWith('a'), v.inf).toBe(true);
        expect(ils.endsWith('èrent'), v.inf).toBe(true);
      } else {
        expect(ans(v, 'passe-simple', 'tu'), v.inf).toBe(je);
        expect(il.endsWith('t'), `${v.inf} ${il}`).toBe(true);
        expect(ils.endsWith('rent'), `${v.inf} ${ils}`).toBe(true);
      }
      expect(nous.endsWith('mes'), v.inf).toBe(true);
      expect(vous.endsWith('tes'), v.inf).toBe(true);
    }
  });
});

describe('compound tenses use the right helper', () => {
  const ETRE_PRESENT = new Set(['suis', 'es', 'est', 'sommes', 'êtes', 'sont']);
  const AVOIR_PRESENT = new Set(['ai', 'as', 'a', 'avons', 'avez', 'ont']);

  it('the passé composé starts with avoir or être as the verb takes', () => {
    for (const v of bare) {
      const first = ans(v, 'passe-compose', 'je').split(' ')[0].replace(/^j'/, '');
      const word = ans(v, 'passe-compose', 'tu').split(' ')[0];
      if (v.aux === 'avoir') expect(AVOIR_PRESENT.has(word), `${v.inf}: ${word}`).toBe(true);
      else expect(ETRE_PRESENT.has(word), `${v.inf}: ${word} ${first}`).toBe(true);
    }
  });

  it('every reflexive verb takes être and the imperative joins its pronoun with a hyphen', () => {
    for (const v of VERBS.filter(v => v.reflexive)) {
      expect(v.aux, v.inf).toBe('etre');
      expect(ans(v, 'imperatif', 'tu'), v.inf).toMatch(/-toi$/);
      expect(ans(v, 'imperatif', 'nous'), v.inf).toMatch(/-nous$/);
      expect(ans(v, 'imperatif', 'vous'), v.inf).toMatch(/-vous$/);
      expect(ans(v, 'passe-compose', 'je'), v.inf).toMatch(/^(me|m') ?(suis|étais)? ?/);
    }
  });

  it('the usual être verbs (and no others in the common list) take être', () => {
    const must = ['aller', 'venir', 'arriver', 'partir', 'entrer', 'rester', 'tomber', 'devenir', 'revenir', 'mourir', 'naître'];
    for (const inf of must) expect(VERBS.find(v => v.inf === inf)?.aux, inf).toBe('etre');
    const both = ['sortir', 'monter', 'descendre', 'rentrer', 'retourner', 'passer'];
    for (const inf of both) expect(VERBS.find(v => v.inf === inf)?.aux, inf).toBe('both');
    for (const inf of ['manger', 'parler', 'prendre', 'faire', 'avoir', 'être', 'convenir', 'prévenir']) {
      expect(VERBS.find(v => v.inf === inf)?.aux, inf).toBe('avoir');
    }
  });
});
