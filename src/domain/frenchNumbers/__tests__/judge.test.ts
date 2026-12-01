import { describe, expect, it } from 'vitest';
import { breakdown } from '../explain';
import { dateItem, numberItem, phoneItem, priceItem, tensItem, timeItem, yearItem } from '../items';
import { judgeDigits, judgeWords, numberSlip } from '../judge';

const grade = (item: Parameters<typeof judgeWords>[0], typed: string) => judgeWords(item, typed).grade;

describe('judgeDigits', () => {
  it('reads whole numbers with spaces or dots between thousands', () => {
    const n = numberItem(1250);
    for (const typed of ['1250', '1 250', '1\u202f250', '1.250', ' 1250 ']) expect(judgeDigits(n, typed).grade, typed).toBe('perfect');
    expect(judgeDigits(n, '1,250').grade).toBe('wrong');
    expect(judgeDigits(n, '1,250').notes[0]).toMatch(/couldn.t read/);
    expect(judgeDigits(n, '1205').grade).toBe('wrong');
  });

  it('names the 70/90 slip instead of just saying wrong', () => {
    expect(judgeDigits(tensItem(77), '67').notes.join(' ')).toMatch(/soixante-dix.*60 \+ 10.*77, not 67/);
    expect(judgeDigits(tensItem(95), '85').notes.join(' ')).toMatch(/quatre-vingt-dix.*80 \+ 10/);
    expect(judgeDigits(numberItem(14), '40').notes.join(' ')).toMatch(/quatorze.*quarante/);
    expect(judgeDigits(numberItem(41), '14').notes.join(' ')).toMatch(/order of the digits/);
  });

  it('accepts a price however a learner writes it', () => {
    const p = priceItem(350);
    for (const typed of ['3,50', '3.50', '3,5', '3,50 €', '3,50€', '3€50', '3 euros 50', '3,50 euros']) expect(judgeDigits(p, typed).grade, typed).toBe('perfect');
    expect(judgeDigits(p, '3,05').grade).toBe('wrong');
    expect(judgeDigits(priceItem(80), '80 centimes').grade).toBe('perfect');
    expect(judgeDigits(priceItem(80), '0,80').grade).toBe('perfect');
    expect(judgeDigits(priceItem(100000), '1 000 €').grade).toBe('perfect');
    expect(judgeDigits(priceItem(100000), '1000').grade).toBe('perfect');
    expect(judgeDigits(priceItem(7175), '61,75').notes.join(' ')).toMatch(/euros/);
  });

  it('wants the day first in a date, and the year only when there is one', () => {
    const d = dateItem({ day: 14, month: 7, year: null, weekday: true });
    for (const typed of ['14/07', '14/7', '14.07', '14 07', '14 juillet', 'le 14 juillet', 'mardi 14/07']) expect(judgeDigits(d, typed).grade, typed).toBe('perfect');
    expect(judgeDigits(d, '07/14').grade).toBe('wrong');
    expect(judgeDigits(d, '7/14').notes[0]).toMatch(/day comes first/);
    expect(judgeDigits(d, '14/07/1998').grade).toBe('wrong');
    const y = dateItem({ day: 1, month: 5, year: 1998, weekday: false });
    expect(judgeDigits(y, '1/5/1998').grade).toBe('perfect');
    expect(judgeDigits(y, '1er mai 1998').grade).toBe('perfect');
    expect(judgeDigits(y, '1/5/1988').grade).toBe('wrong');
    expect(judgeDigits(y, '1/5').grade).toBe('wrong');
  });

  it('takes 24-hour times exactly and everyday times on either side of noon', () => {
    const official = timeItem(17, 45, 'official');
    for (const typed of ['17h45', '17:45', '17 h 45', '17H45']) expect(judgeDigits(official, typed).grade, typed).toBe('perfect');
    expect(judgeDigits(official, '5h45').grade).toBe('wrong');
    expect(judgeDigits(official, '5h45').notes[0]).toMatch(/24-hour/);
    const everyday = timeItem(17, 45, 'everyday');
    for (const typed of ['5h45', '17h45', '05:45', '17h45']) expect(judgeDigits(everyday, typed).grade, typed).toBe('perfect');
    expect(judgeDigits(everyday, '6h45').grade).toBe('wrong');
    expect(judgeDigits(timeItem(8, 0, 'official'), '8h').grade).toBe('perfect');
    expect(judgeDigits(timeItem(0, 0, 'official'), '0h00').grade).toBe('perfect');
    expect(judgeDigits(timeItem(0, 0, 'official'), '24h00').grade).toBe('perfect');
    expect(judgeDigits(timeItem(12, 30, 'everyday'), '0h30').grade).toBe('perfect');
  });

  it('reads a phone number with any spacing and points at the wrong pair', () => {
    const p = phoneItem('0671829477');
    for (const typed of ['0671829477', '06 71 82 94 77', '06.71.82.94.77', '06-71-82-94-77']) expect(judgeDigits(p, typed).grade, typed).toBe('perfect');
    const miss = judgeDigits(p, '06 61 82 94 77');
    expect(miss.grade).toBe('wrong');
    expect(miss.notes[0]).toMatch(/pair 71 \(soixante et onze\)/);
    expect(judgeDigits(p, '06 71').notes[0]).toMatch(/ten digits/);
  });

  it('says how to write it when it cannot read the answer', () => {
    expect(judgeDigits(numberItem(5), 'cinq').notes[0]).toMatch(/Write it in digits/);
    expect(judgeDigits(timeItem(5, 0, 'official'), 'cinq').notes[0]).toMatch(/17h45/);
  });
});

describe('judgeWords', () => {
  it('accepts every layout of the same words', () => {
    const n = tensItem(97);
    for (const typed of ['quatre-vingt-dix-sept', 'quatre vingt dix sept', 'Quatre-Vingt-Dix-Sept', '  quatre-vingt-dix-sept  ']) expect(grade(n, typed), typed).toBe('perfect');
    expect(grade(numberItem(21), 'vingt-et-un')).toBe('perfect');
    expect(grade(tensItem(71), 'soixante-et-onze')).toBe('perfect');
  });

  it('names a missing or extra et', () => {
    expect(judgeWords(numberItem(21), 'vingt un')).toMatchObject({ grade: 'almost', credit: 0.5 });
    expect(judgeWords(numberItem(21), 'vingt un').notes[0]).toMatch(/There is an “et”/);
    expect(judgeWords(numberItem(81), 'quatre-vingt-et-un')).toMatchObject({ grade: 'almost' });
    expect(judgeWords(numberItem(81), 'quatre-vingt-et-un').notes[0]).toMatch(/No “et” here/);
  });

  it('names the s of quatre-vingts and cents', () => {
    expect(judgeWords(tensItem(80), 'quatre-vingt').notes[0]).toMatch(/quatre-vingts, deux cents/);
    expect(judgeWords(numberItem(200), 'deux cent').grade).toBe('almost');
    expect(judgeWords(numberItem(203), 'deux cents trois').notes[0]).toMatch(/s only when/);
    expect(judgeWords(tensItem(97), 'quatre-vingts-dix-sept').grade).toBe('almost');
  });

  it('understands Belgian and Swiss words but says what the exam wants', () => {
    const v = judgeWords(tensItem(77), 'septante-sept');
    expect(v.grade).toBe('almost');
    expect(v.notes[0]).toMatch(/Belgium and Switzerland.*soixante-dix-sept/);
    expect(grade(tensItem(99), 'nonante-neuf')).toBe('almost');
  });

  it('forgives a missing accent and one typo, but not another number word', () => {
    expect(judgeWords(numberItem(0), 'zero')).toMatchObject({ grade: 'almost' });
    expect(judgeWords(numberItem(0), 'zero').notes[0]).toMatch(/accents/);
    expect(grade(tensItem(77), 'soixante-dix-set')).toBe('almost');
    expect(grade(numberItem(10), 'six')).toBe('wrong');
    expect(grade(numberItem(6), 'dix')).toBe('wrong');
    expect(grade(numberItem(13), 'trente')).toBe('wrong');
  });

  it('says which number was written when it was another one', () => {
    const v = judgeWords(tensItem(77), 'soixante-dix-huit');
    expect(v.grade).toBe('wrong');
    expect(v.notes[0]).toBe('What you wrote is 78.');
    expect(judgeWords(tensItem(77), 'soixante-sept').notes.join(' ')).toMatch(/is 67.*60 \+ 10/);
    expect(judgeWords(tensItem(77), '').notes[0]).toMatch(/Write the number/);
  });

  it('marks dates with le optional and premier for the first', () => {
    const first = dateItem({ day: 1, month: 5, year: null, weekday: false });
    expect(grade(first, 'le premier mai')).toBe('perfect');
    expect(grade(first, 'premier mai')).toBe('perfect');
    expect(grade(first, 'le un mai')).toBe('wrong');
    const full = dateItem({ day: 14, month: 7, year: 1998, weekday: true });
    expect(grade(full, 'le mardi quatorze juillet mille neuf cent quatre-vingt-dix-huit')).toBe('perfect');
    expect(grade(full, 'mardi quatorze juillet dix-neuf cent quatre-vingt-dix-huit')).toBe('perfect');
    expect(grade(full, 'le mardi quatorze juillet mille neuf cent quatre-vingt-dix-neuf')).toBe('wrong');
    expect(grade(dateItem({ day: 20, month: 8, year: null, weekday: false }), 'le vingt aout')).toBe('almost');
  });

  it('marks times in the spoken and the official way', () => {
    const t = timeItem(17, 45, 'everyday');
    expect(grade(t, 'six heures moins le quart')).toBe('perfect');
    expect(grade(t, 'dix-sept heures quarante-cinq')).toBe('perfect');
    expect(grade(t, 'six heures et quart')).toBe('wrong');
    expect(grade(timeItem(12, 30, 'everyday'), 'midi et demi')).toBe('perfect');
    expect(grade(timeItem(17, 45, 'official'), 'six heures moins le quart')).toBe('wrong');
    expect(grade(timeItem(20, 15, 'official'), 'vingt heures et quart')).toBe('perfect');
  });

  it('marks prices, forgiving the plural of euro', () => {
    const p = priceItem(350);
    expect(grade(p, 'trois euros cinquante')).toBe('perfect');
    expect(grade(p, 'trois euros cinquante centimes')).toBe('perfect');
    expect(grade(p, 'trois euro cinquante')).toBe('almost');
    expect(judgeWords(p, 'trois euro cinquante').notes[0]).toMatch(/takes an s/);
    expect(grade(p, 'trois euros quarante')).toBe('wrong');
  });

  it('marks a year spelt the dix-neuf cent way', () => {
    expect(grade(yearItem(1998), 'dix-neuf cent quatre-vingt-dix-huit')).toBe('perfect');
    expect(grade(yearItem(1998), 'mille neuf cent quatre-vingt-dix-huit')).toBe('perfect');
    expect(grade(yearItem(2026), 'deux mille vingt-six')).toBe('perfect');
  });
});

describe('numberSlip', () => {
  it('stays quiet when there is nothing useful to say', () => {
    expect(numberSlip(77, 77)).toBeNull();
    expect(numberSlip(12, 99)).toBeNull();
    expect(numberSlip(5, 6)).toBeNull();
  });
});

describe('breakdown', () => {
  it('shows the arithmetic behind 70 to 99', () => {
    expect(breakdown(77)).toEqual(['soixante-dix-sept is soixante + dix-sept: 60 + 17 = 77.']);
    expect(breakdown(71)[0]).toBe('soixante et onze is soixante + onze: 60 + 11 = 71.');
    expect(breakdown(71)[1]).toMatch(/“et” joins un or onze/);
    expect(breakdown(95)).toEqual(['quatre-vingt-quinze is quatre-vingt + quinze: 4 × 20 + 15 = 95.']);
    expect(breakdown(80)[0]).toMatch(/4 × 20 = 80.*s only when nothing follows/);
    expect(breakdown(81)[1]).toMatch(/No “et” after quatre-vingt/);
  });

  it('explains cent, mille and million', () => {
    expect(breakdown(300).join(' ')).toMatch(/deux cents, but deux cent trois/);
    expect(breakdown(1200).join(' ')).toMatch(/never “un mille”/);
    expect(breakdown(5000).join(' ')).toMatch(/Mille never takes an s/);
    expect(breakdown(2_000_000).join(' ')).toMatch(/un million, but deux millions/);
    expect(breakdown(7)).toEqual([]);
  });
});
