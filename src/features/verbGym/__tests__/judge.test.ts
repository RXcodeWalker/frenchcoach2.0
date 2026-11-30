import { describe, expect, it } from 'vitest';
import { findVerb } from '../../../data/verbs';
import { conjugate } from '../../../domain/conjugation/conjugate';
import type { FormId, SubjectId } from '../../../domain/conjugation/types';
import { judgeTyped, markTyped, reduceTyped } from '../judge';

const verb = (inf: string) => findVerb(inf)!;
function judge(inf: string, form: FormId, subject: SubjectId | null, typed: string) {
  const v = verb(inf);
  const expected = conjugate(v, form, subject)!;
  return judgeTyped(v, form, subject, typed, expected);
}

describe('typed answers that are right', () => {
  it.each([
    ['ai mangé'], ["j'ai mangé"], ['J’ai mangé.'], ['  AI   MANGÉ  '], ["j' ai mangé"],
  ])('accepts %s', typed => {
    expect(judge('manger', 'passe-compose', 'je', typed).mark.verdict).toBe('correct');
  });

  it('accepts a subject pronoun typed before the verb, with que for the subjunctive', () => {
    expect(judge('finir', 'subjonctif', 'tu', 'que tu finisses').mark.verdict).toBe('correct');
    expect(judge('finir', 'subjonctif', 'il', "qu'il finisse").mark.verdict).toBe('correct');
    expect(judge('finir', 'present', 'nous', 'nous finissons').mark.verdict).toBe('correct');
  });

  it('reads a hyphen as a space', () => {
    expect(judge('se laver', 'imperatif', 'tu', 'lave toi').mark.verdict).toBe('correct');
    expect(judge('se laver', 'imperatif', 'tu', 'Lave-toi !').mark.verdict).toBe('correct');
  });

  it('needs the reflexive pronoun but not the subject', () => {
    expect(judge('se laver', 'present', 'je', 'me lave').mark.verdict).toBe('correct');
    expect(judge('se laver', 'present', 'je', 'je me lave').mark.verdict).toBe('correct');
    const missing = judge('se laver', 'present', 'je', 'lave');
    expect(missing.mark.verdict).not.toBe('correct');
    expect(missing.diagnoses.map(d => d.kind)).toContain('no-reflexive');
  });

  it('accepts either agreement for je and the other spelling of payer', () => {
    expect(judge('aller', 'passe-compose', 'je', 'suis allée').mark.verdict).toBe('correct');
    expect(judge('aller', 'passe-compose', 'je', 'suis allé').mark.verdict).toBe('correct');
    expect(judge('payer', 'present', 'je', 'paye').mark.verdict).toBe('correct');
    expect(judge('payer', 'present', 'je', 'paie').mark.verdict).toBe('correct');
  });

  it('never strips the answer away: "on" is a pronoun only before something', () => {
    expect(reduceTyped('on')).toBe('on');
    expect(reduceTyped('ont')).toBe('ont');
  });
});

describe('typed answers that are nearly right', () => {
  it('a missing accent is "accent", with the accepted spelling', () => {
    const j = judge('manger', 'passe-compose', 'je', 'ai mange');
    expect(j.mark.verdict).toBe('accent');
    expect(j.mark.expected).toBe('ai mangé');
    expect(judge('acheter', 'present', 'je', 'achete').mark.verdict).toBe('accent');
    expect(judge('apprendre', 'present', 'je', 'apprends').mark.verdict).toBe('correct');
  });

  it('one letter off is "close"', () => {
    expect(judge('manger', 'present', 'nous', 'mangons').mark.verdict).toBe('close');
    expect(judge('finir', 'present', 'nous', 'finisons').mark.verdict).toBe('close');
  });

  it('a short word never counts as "close"', () => {
    expect(markTyped(conjugate(verb('avoir'), 'present', 'tu')!, 'ai').verdict).toBe('wrong');
  });

  it('something else is wrong, and an empty answer is wrong', () => {
    expect(judge('manger', 'present', 'je', 'dormir').mark.verdict).toBe('wrong');
    expect(judge('manger', 'present', 'je', '   ').mark.verdict).toBe('wrong');
  });
});

describe('a wrong answer is explained', () => {
  it('names the other tense: mangeais is not the conditional', () => {
    const j = judge('manger', 'conditionnel', 'je', 'mangeais');
    expect(j.mark.verdict).toBe('wrong');
    expect(j.diagnoses[0]).toMatchObject({ kind: 'other-form', form: 'imparfait', phrase: 'je mangeais' });
  });

  it('a one-letter slip that is another real form is not "close"', () => {
    const j = judge('manger', 'conditionnel', 'je', 'mangerai');
    expect(j.mark.verdict).toBe('wrong');
    expect(j.diagnoses.some(d => d.kind === 'other-form' && d.form === 'futur-simple')).toBe(true);
  });

  it('names the other person: mange for tu', () => {
    const j = judge('manger', 'present', 'tu', 'mange');
    expect(j.mark.verdict).toBe('wrong');
    expect(j.diagnoses[0]).toMatchObject({ kind: 'other-form', form: 'present', subject: 'je' });
  });

  it('a participle typed as a present is another form, not an accent slip', () => {
    const j = judge('manger', 'participe-passe', null, 'mange');
    expect(j.mark.verdict).toBe('wrong');
    expect(j.diagnoses[0].kind).toBe('other-form');
  });

  it('spots the wrong helper verb', () => {
    const j = judge('aller', 'passe-compose', 'il', 'a allé');
    expect(j.diagnoses.map(d => d.kind)).toContain('wrong-auxiliary');
    const k = judge('manger', 'passe-compose', 'il', 'est mangé');
    expect(k.diagnoses.map(d => d.kind)).toContain('wrong-auxiliary');
  });

  it('spots a participle that was not agreed', () => {
    const j = judge('aller', 'passe-compose', 'elle', 'est allé');
    expect(j.mark.verdict).not.toBe('correct');
    expect(j.diagnoses.map(d => d.kind)).toContain('agreement');
  });

  it('spots a regular ending on an irregular verb', () => {
    const j = judge('aller', 'futur-simple', 'je', 'allerai');
    expect(j.diagnoses.find(d => d.kind === 'regularised')).toMatchObject({ regular: 'allerai' });
    const k = judge('prendre', 'imparfait', 'je', 'prendais');
    expect(k.diagnoses.map(d => d.kind)).toContain('regularised');
  });

  it('spots the infinitive', () => {
    expect(judge('manger', 'present', 'je', 'manger').diagnoses.map(d => d.kind)).toContain('infinitive');
  });

  it('says nothing about an answer that is not a form of the verb', () => {
    expect(judge('manger', 'present', 'je', 'xyz').diagnoses).toEqual([]);
  });
});

describe('every form of every verb marks itself right', () => {
  it('types back as the answer, the whole phrase, each alternative, in capitals and without accents', async () => {
    const { VERBS } = await import('../../../data/verbs');
    const { formsFor, subjectsFor } = await import('../../../domain/conjugation/conjugate');
    const failures: string[] = [];
    for (const v of VERBS) {
      for (const form of formsFor(v)) {
        const subjects = form === 'participe-passe' || form === 'participe-present' ? [null] : subjectsFor(v, form);
        for (const s of subjects) {
          const c = conjugate(v, form, s)!;
          const tries = [c.answer, c.phrase, c.answer.toUpperCase(), ...c.alts, `${c.phrase}.`];
          for (const t of tries) {
            const j = judgeTyped(v, form, s, t, c);
            if (j.mark.verdict !== 'correct') failures.push(`${v.inf} ${form} ${s}: typed "${t}" → ${j.mark.verdict}`);
          }
          const bare = c.answer.normalize('NFD').replace(/[̀-ͯ]/g, '');
          const j = judgeTyped(v, form, s, bare, c);
          if (j.mark.verdict === 'wrong' && bare !== c.answer) {
            // a stripped answer may legitimately be another real form (mange for mangé); anything else must be "accent"
            if (!j.diagnoses.some(d => d.kind === 'other-form')) failures.push(`${v.inf} ${form} ${s}: no accents "${bare}" → wrong`);
          }
        }
      }
    }
    expect(failures.slice(0, 20)).toEqual([]);
  }, 60_000);
});
