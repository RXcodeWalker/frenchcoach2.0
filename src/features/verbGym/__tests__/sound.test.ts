import { describe, expect, it } from 'vitest';
import { VERBS, findVerb } from '../../../data/verbs';
import { conjugate } from '../../../domain/conjugation/conjugate';
import { markSpoken, phraseSoundKey, soundAlikes, soundKey } from '../sound';

const same = (...words: string[]) => {
  const keys = words.map(w => soundKey(w));
  expect(new Set(keys).size, `${words.join(' / ')} → ${keys.join(' / ')}`).toBe(1);
};
const differ = (a: string, b: string) => expect(soundKey(a), `${a} vs ${b}`).not.toBe(soundKey(b));

describe('which forms sound the same', () => {
  it('the silent endings of an -er verb', () => same('mange', 'manges', 'mangent'));
  it('the imparfait and conditionnel endings', () => {
    same('parlais', 'parlait', 'parlaient');
    same('mangerais', 'mangerait', 'mangeraient');
  });
  it('é, er and ez', () => same('parlé', 'parlée', 'parlés', 'parler', 'parlez'));
  it('silent s, t and x', () => {
    same('finis', 'finit');
    same('peux', 'peut');
    same('vaux', 'vaut');
    same('suis', 'suit');
    same('fais', 'fait');
    same('dis', 'dit');
    same('sers', 'sert');
    same('a', 'as');
  });
  it('a silent d after n', () => same('prend', 'prends'));
  it('is not fooled by -ent that is not a plural', () => same('viens', 'vient'));
  it('compound forms word by word', () => same('ai mangé', 'ai mangée', 'ai manger'));
  it('the circumflex and its absence', () => same('plaît', 'plais'));
});

describe('which forms do not', () => {
  it('a third-person plural that is said (it has its own consonant)', () => {
    differ('prend', 'prennent');
    differ('peut', 'peuvent');
    differ('vient', 'viennent');
    differ('finit', 'finissent');
    differ('dit', 'dites');
    differ('met', 'mettent');
  });
  it('different stems', () => {
    differ('mange', 'mangeons');
    differ('mangeons', 'mangerons');
    differ('finissions', 'finirions');
    differ('parle', 'parlé');
  });
  it('the closed é and the open è are different tenses: vous parlez is not il parlait', () => {
    differ('parlez', 'parlait');
    differ('parlé', 'parlais');
    differ('parlerai', 'parlerais');
    differ('ai', 'ais');
    differ('serai', 'serais');
  });
  it('the loose key (used for the choices in a hear question) merges them, so they are never offered together', () => {
    expect(soundKey('parlerai', true)).toBe(soundKey('parlerais', true));
    expect(soundKey('parlez', true)).toBe(soundKey('parlait', true));
    expect(soundKey('parle', true)).not.toBe(soundKey('parlerai', true));
  });
});

describe('the whole phrase', () => {
  it('il and ils (elle and elles) are said alike before a consonant, je and tu are not', () => {
    expect(phraseSoundKey('il', 'parle')).toBe(phraseSoundKey('ils', 'parlent'));
    expect(phraseSoundKey('elle', 'parle')).toBe(phraseSoundKey('elles', 'parlent'));
    expect(phraseSoundKey('je', 'parle')).not.toBe(phraseSoundKey('tu', 'parles'));
    expect(phraseSoundKey('je', 'parle')).not.toBe(phraseSoundKey('il', 'parle'));
  });
});

describe('marking what was said', () => {
  const manger = findVerb('manger')!;
  const expected = conjugate(manger, 'present', 'tu')!;

  it('accepts the spelling, with or without the pronoun', () => {
    expect(markSpoken(expected, 'tu manges')).toEqual({ heard: true, bySound: false });
    expect(markSpoken(expected, 'manges')).toEqual({ heard: true, bySound: false });
  });

  it('accepts a spelling that sounds the same, and says so', () => {
    expect(markSpoken(expected, 'il mange')).toEqual({ heard: true, bySound: true });
    expect(markSpoken(expected, 'ils mangent')).toEqual({ heard: true, bySound: true });
  });

  it('does not accept a different sound', () => {
    expect(markSpoken(expected, 'tu mangeais').heard).toBe(false);
    expect(markSpoken(expected, 'nous mangeons').heard).toBe(false);
    // a different tense, not a different spelling
    const vous = conjugate(manger, 'present', 'vous')!;
    expect(markSpoken(vous, 'il mangeait').heard).toBe(false);
    expect(markSpoken(vous, 'vous mangez').heard).toBe(true);
    expect(markSpoken(conjugate(manger, 'futur-simple', 'je')!, 'je mangerais').heard).toBe(false);
    expect(markSpoken(expected, '').heard).toBe(false);
  });

  it('accepts é for er in a compound form, which a recogniser mixes up', () => {
    const pc = conjugate(manger, 'passe-compose', 'je')!;
    expect(markSpoken(pc, "j'ai manger").heard).toBe(true);
    expect(markSpoken(pc, "j'ai mangé").heard).toBe(true);
    expect(markSpoken(pc, "j'ai mangée").bySound).toBe(true);
  });
});

describe('naming the forms that sound alike', () => {
  it('lists the other spellings of the same sound, same tense first', () => {
    const manger = findVerb('manger')!;
    const c = conjugate(manger, 'present', 'je')!;
    const alikes = soundAlikes(manger, 'present', c);
    // only the spellings that differ: il mange is spelt like je mange, so it is no lesson
    expect(alikes).toEqual(['tu manges', 'ils mangent']);
  });

  it('names nothing when the sound is unique', () => {
    const manger = findVerb('manger')!;
    expect(soundAlikes(manger, 'present', conjugate(manger, 'present', 'nous')!)).toEqual([]);
  });
});

describe('saying a different tense is never accepted by sound', () => {
  it('for every -er verb: vous parlez ≠ il parlait, and je parlerai ≠ je parlerais', () => {
    let checked = 0;
    for (const v of VERBS.filter(v => v.tags.includes('regular-er') && !v.impersonal)) {
      const present = conjugate(v, 'present', 'vous')!;
      const imparfait = conjugate(v, 'imparfait', 'il')!;
      expect(markSpoken(present, imparfait.phrase).heard, `${v.inf}: ${present.answer} vs ${imparfait.phrase}`).toBe(false);
      const fut = conjugate(v, 'futur-simple', 'je')!;
      const cond = conjugate(v, 'conditionnel', 'je')!;
      expect(markSpoken(fut, cond.phrase).heard, `${v.inf}: ${fut.answer} vs ${cond.phrase}`).toBe(false);
      expect(markSpoken(cond, fut.phrase).heard, `${v.inf}: ${cond.answer} vs ${fut.phrase}`).toBe(false);
      checked++;
    }
    expect(checked).toBeGreaterThan(150);
  });
});
