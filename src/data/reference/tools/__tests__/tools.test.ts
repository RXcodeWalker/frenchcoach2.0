import { describe, expect, it } from 'vitest';
import {
  HUB_PATH,
  LEAF_PATHS,
  TOOLS_LIST,
  analyzeLiaisons,
  cleanNounInput,
  formatFrenchDateTime,
  getSeoForPath,
  guessGender,
  numberToFrench,
} from '../index';

describe('Number-to-French Converter', () => {
  it('converts 0 and 1-19 accurately', () => {
    expect(numberToFrench(0).words).toBe('zéro');
    expect(numberToFrench(1).words).toBe('un');
    expect(numberToFrench(16).words).toBe('seize');
    expect(numberToFrench(17).words).toBe('dix-sept');
    expect(numberToFrench(19).words).toBe('dix-neuf');
  });

  it('handles France base-20 forms, hyphens, et un, and plural -s rules', () => {
    expect(numberToFrench(21, 'france').words).toBe('vingt et un');
    expect(numberToFrench(70, 'france').words).toBe('soixante-dix');
    expect(numberToFrench(71, 'france').words).toBe('soixante et onze');
    expect(numberToFrench(80, 'france').words).toBe('quatre-vingts');
    expect(numberToFrench(81, 'france').words).toBe('quatre-vingt-un');
    expect(numberToFrench(91, 'france').words).toBe('quatre-vingt-onze');
    expect(numberToFrench(99, 'france').words).toBe('quatre-vingt-dix-neuf');
  });

  it('handles Belgian/Swiss septante, huitante, nonante', () => {
    expect(numberToFrench(70, 'belgium-swiss').words).toBe('septante');
    expect(numberToFrench(71, 'belgium-swiss').words).toBe('septante et un');
    expect(numberToFrench(80, 'belgium-swiss').words).toBe('huitante');
    expect(numberToFrench(81, 'belgium-swiss').words).toBe('huitante et un');
    expect(numberToFrench(90, 'belgium-swiss').words).toBe('nonante');
    expect(numberToFrench(95, 'belgium-swiss').words).toBe('nonante-cinq');
  });

  it('handles hundreds, thousands, millions, and billions with agreement rules', () => {
    expect(numberToFrench(100).words).toBe('cent');
    expect(numberToFrench(101).words).toBe('cent un');
    expect(numberToFrench(200).words).toBe('deux cents');
    expect(numberToFrench(201).words).toBe('deux cent un');
    expect(numberToFrench(1000).words).toBe('mille');
    expect(numberToFrench(1984).words).toBe('mille neuf cent quatre-vingt-quatre');
    expect(numberToFrench(2026).words).toBe('deux mille vingt-six');
    expect(numberToFrench(80000).words).toBe('quatre-vingt mille');
    expect(numberToFrench(200000).words).toBe('deux cent mille');
    expect(numberToFrench(1000000).words).toBe('un million');
    expect(numberToFrench(2500000).words).toBe('deux millions cinq cent mille');
    expect(numberToFrench(1000000000).words).toBe('un milliard');
    expect(numberToFrench(2000000080).words).toBe('deux milliards quatre-vingts');
  });

  it('throws on invalid inputs', () => {
    expect(() => numberToFrench(-1)).toThrow();
    expect(() => numberToFrench(1.5)).toThrow();
    expect(() => numberToFrench(1_000_000_000_000)).toThrow();
  });
});

describe('Liaison Checker', () => {
  it('identifies obligatory liaisons with phonetic hints', () => {
    const res = analyzeLiaisons('Les amis ont un petit appartement.');
    const oblig = res.matches.filter((m) => m.type === 'obligatory');
    expect(oblig.map((m) => `${m.word1}_${m.word2}`)).toEqual([
      'Les_amis',
      'petit_appartement',
    ]);
    expect(oblig[0].sound).toBe('[z]');
    expect(oblig[1].sound).toBe('[t]');
  });

  it('flags forbidden liaisons (et, aspirated h, onze, punctuation)', () => {
    const res = analyzeLiaisons('Les héros mangent des haricots et un hibou.');
    const forbidden = res.matches.filter((m) => m.type === 'forbidden');
    expect(forbidden.map((m) => `${m.word1}||${m.word2}`)).toEqual([
      'Les||héros',
      'des||haricots',
      'et||un',
      'un||hibou',
    ]);
  });

  it('handles neuf ans [v], inverted est-il [t], and ignores apostrophe elision', () => {
    const res = analyzeLiaisons("L'ami a neuf ans. Est-il ici ?");
    expect(res.matches.some((m) => m.word1 === 'neuf' && m.word2 === 'ans' && m.sound === '[v]')).toBe(true);
    expect(res.matches.some((m) => m.word1 === 'Est' && m.word2 === 'il' && m.type === 'obligatory')).toBe(true);
    expect(res.matches.some((m) => m.word1 === 'L')).toBe(false);
  });
});

describe('Gender Guesser', () => {
  it('strips leading articles cleanly', () => {
    expect(cleanNounInput('la maison')).toBe('maison');
    expect(cleanNounInput("l'université")).toBe('université');
    expect(cleanNounInput('un problème')).toBe('problème');
  });

  it('predicts common suffix rules accurately', () => {
    expect(guessGender('conversation').gender).toBe('féminin');
    expect(guessGender('gouvernement').gender).toBe('masculin');
    expect(guessGender('tourisme').gender).toBe('masculin');
    expect(guessGender('fromage').gender).toBe('masculin');
    expect(guessGender('université').gender).toBe('féminin');
    expect(guessGender('université').withDefinite).toBe("l'université");
  });

  it('handles curated exceptions accurately', () => {
    expect(guessGender('problème').gender).toBe('masculin');
    expect(guessGender('problème').isException).toBe(true);
    expect(guessGender('plage').gender).toBe('féminin');
    expect(guessGender('plage').isException).toBe(true);
    expect(guessGender('musée').gender).toBe('masculin');
    expect(guessGender('eau').gender).toBe('féminin');
    expect(guessGender('photo').gender).toBe('féminin');
    expect(guessGender('silence').gender).toBe('masculin');
  });
});

describe('Date & Time Speaker', () => {
  it('formats 1st of month with 1er and premier in spoken form', () => {
    const res = formatFrenchDateTime('2026-12-01', '14:15');
    expect(res.dateText).toBe('le mardi 1er décembre 2026');
    expect(res.dateSpoken).toBe('le mardi premier décembre deux mille vingt-six');
    expect(res.time12h).toBe('il est deux heures et quart');
    expect(res.time24h).toBe('il est quatorze heures quinze');
  });

  it('handles midi, minuit, et demi/et demie, and moins le quart', () => {
    expect(formatFrenchDateTime('2026-05-10', '12:00').time12h).toBe('il est midi');
    expect(formatFrenchDateTime('2026-05-10', '00:00').time12h).toBe('il est minuit');
    expect(formatFrenchDateTime('2026-05-10', '00:00').time24h).toBe('il est zéro heure');
    expect(formatFrenchDateTime('2026-05-10', '12:30').time12h).toBe('il est midi et demi');
    expect(formatFrenchDateTime('2026-05-10', '14:30').time12h).toBe('il est deux heures et demie');
    expect(formatFrenchDateTime('2026-05-10', '14:45').time12h).toBe('il est trois heures moins le quart');
    expect(formatFrenchDateTime('2026-05-10', '01:00').time12h).toBe('il est une heure');
    expect(formatFrenchDateTime('2026-05-10', '21:30').time24h).toBe('il est vingt et une heures trente');
  });
});

describe('Tools SEO & Paths Contract', () => {
  it('provides valid SEO metadata for hub and all 4 tools', () => {
    const allPaths = [HUB_PATH, ...LEAF_PATHS];
    expect(allPaths).toHaveLength(5);
    expect(TOOLS_LIST).toHaveLength(4);

    for (const path of allPaths) {
      const seo = getSeoForPath(path);
      expect(seo, path).toBeDefined();
      expect(seo!.title.length).toBeLessThanOrEqual(75);
      expect(seo!.description.length).toBeGreaterThanOrEqual(80);
      expect(seo!.description.length).toBeLessThanOrEqual(190);
      expect(seo!.canonicalPath).toBe(path);
      expect(seo!.robots).toBe('index, follow');
    }
    expect(getSeoForPath('/tools/unknown')).toBeUndefined();
  });
});
