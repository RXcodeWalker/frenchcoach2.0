import { describe, expect, it } from 'vitest';
import {
  dateDigits, dateFrench, everydayTimeFrench, groupDigits, officialTimeFrench, phoneDigits, phoneFrench, priceDigits, priceFrench,
  timeDigits, weekdayOf, yearFrench,
} from '../format';

describe('dates', () => {
  it('says the first as premier and every other day as a number', () => {
    expect(dateFrench({ day: 1, month: 5, year: null, weekday: false }).french).toBe('le premier mai');
    expect(dateFrench({ day: 2, month: 5, year: null, weekday: false }).french).toBe('le deux mai');
    expect(dateFrench({ day: 21, month: 3, year: null, weekday: false }).french).toBe('le vingt et un mars');
    expect(dateFrench({ day: 31, month: 12, year: null, weekday: false }).french).toBe('le trente et un décembre');
    expect(dateFrench({ day: 8, month: 8, year: null, weekday: false }).french).toBe('le huit août');
  });

  it('adds the year, with the dix-neuf cent way as an accepted spelling and le optional', () => {
    const d = dateFrench({ day: 14, month: 7, year: 1998, weekday: false });
    expect(d.french).toBe('le quatorze juillet mille neuf cent quatre-vingt-dix-huit');
    expect(d.alts).toContain('le quatorze juillet dix-neuf cent quatre-vingt-dix-huit');
    expect(d.alts).toContain('quatorze juillet mille neuf cent quatre-vingt-dix-huit');
  });

  it('knows the weekday (14 July 1998 was a Tuesday, 1 January 2000 a Saturday)', () => {
    expect(dateFrench({ day: 14, month: 7, year: 1998, weekday: true }).french).toBe('le mardi quatorze juillet mille neuf cent quatre-vingt-dix-huit');
    expect(dateFrench({ day: 1, month: 1, year: 2000, weekday: true }).french).toBe('le samedi premier janvier deux mille');
    expect(dateFrench({ day: 14, month: 7, year: null, weekday: true }).french).toBe('le mardi quatorze juillet');
    expect(weekdayOf(29, 2, 2024)).toBe(4);
  });

  it('writes the digits day first', () => {
    expect(dateDigits({ day: 3, month: 5, year: null, weekday: false })).toBe('03/05');
    expect(dateDigits({ day: 14, month: 7, year: 1998, weekday: true })).toBe('mardi 14/07/1998');
  });
});

describe('years', () => {
  it('has the hundreds way for 1100–1999 and none for 2000 on', () => {
    expect(yearFrench(1998)).toEqual({ french: 'mille neuf cent quatre-vingt-dix-huit', alts: ['dix-neuf cent quatre-vingt-dix-huit'] });
    expect(yearFrench(1900)).toEqual({ french: 'mille neuf cents', alts: ['dix-neuf cent'] });
    expect(yearFrench(1500).alts).toEqual(['quinze cent']);
    expect(yearFrench(2026)).toEqual({ french: 'deux mille vingt-six', alts: [] });
    expect(yearFrench(2000).french).toBe('deux mille');
    expect(yearFrench(1066).alts).toEqual([]);
  });
});

describe('prices', () => {
  it('says the euros, then the cents', () => {
    expect(priceFrench(350).french).toBe('trois euros cinquante');
    expect(priceFrench(100).french).toBe('un euro');
    expect(priceFrench(205).french).toBe('deux euros cinq');
    expect(priceFrench(1299).french).toBe('douze euros quatre-vingt-dix-neuf');
    expect(priceFrench(7175).french).toBe('soixante et onze euros soixante-quinze');
    expect(priceFrench(8000).french).toBe('quatre-vingts euros');
    expect(priceFrench(100000).french).toBe('mille euros');
  });

  it('says under a euro in centimes, and accepts the centimes word after the cents', () => {
    expect(priceFrench(80).french).toBe('quatre-vingts centimes');
    expect(priceFrench(1).french).toBe('un centime');
    expect(priceFrench(350).alts).toContain('trois euros cinquante centimes');
    expect(priceFrench(101).alts).toContain('un euro un centime');
  });

  it('writes the digits the French way', () => {
    expect(priceDigits(350)).toBe('3,50 €');
    expect(priceDigits(100)).toBe('1 €');
    expect(priceDigits(80)).toBe('0,80 €');
    expect(priceDigits(100000)).toBe('1\u202f000 €');
    expect(groupDigits(1250)).toBe('1\u202f250');
  });
});

describe('clock times', () => {
  it('says the 24-hour clock as two numbers, with une heure and minuit/midi', () => {
    expect(officialTimeFrench(17, 45).french).toBe('dix-sept heures quarante-cinq');
    expect(officialTimeFrench(0, 0).french).toBe('minuit');
    expect(officialTimeFrench(12, 0).french).toBe('midi');
    expect(officialTimeFrench(0, 15).french).toBe('zéro heure quinze');
    expect(officialTimeFrench(1, 5).french).toBe('une heure cinq');
    expect(officialTimeFrench(21, 31).french).toBe('vingt et une heures trente et une');
    expect(officialTimeFrench(8, 0).french).toBe('huit heures');
    expect(officialTimeFrench(20, 15).alts).toContain('vingt heures et quart');
    expect(officialTimeFrench(12, 30).alts).toContain('midi et demi');
    expect(officialTimeFrench(9, 7).alts).toContain('neuf heures zéro sept');
  });

  it('says the everyday clock the way French people do', () => {
    const cases: Array<[number, number, string]> = [
      [5, 45, 'six heures moins le quart'], [17, 45, 'six heures moins le quart'], [12, 30, 'midi et demi'], [0, 30, 'minuit et demi'],
      [1, 30, 'une heure et demie'], [3, 20, 'trois heures vingt'], [3, 35, 'quatre heures moins vingt-cinq'],
      [11, 55, 'midi moins cinq'], [23, 50, 'minuit moins dix'], [7, 0, 'sept heures'], [3, 15, 'trois heures et quart'],
      [12, 15, 'midi et quart'], [8, 5, 'huit heures cinq'], [9, 40, 'dix heures moins vingt'], [0, 0, 'minuit'], [12, 0, 'midi'],
      [13, 45, 'deux heures moins le quart'], [12, 45, 'une heure moins le quart'],
    ];
    for (const [h, m, words] of cases) expect(everydayTimeFrench(h, m).french, `${h}h${m}`).toBe(words);
  });

  it('writes the digits with the minutes always shown', () => {
    expect(timeDigits(17, 5)).toBe('17h05');
    expect(timeDigits(0, 0)).toBe('0h00');
  });
});

describe('phone numbers', () => {
  it('reads in pairs, with zéro before a single digit', () => {
    expect(phoneFrench('0671829477').french).toBe('zéro six soixante et onze quatre-vingt-deux quatre-vingt-quatorze soixante-dix-sept');
    expect(phoneFrench('0102030405').french).toBe('zéro un zéro deux zéro trois zéro quatre zéro cinq');
    expect(phoneFrench('0700808000').french).toBe('zéro sept zéro zéro quatre-vingts quatre-vingts zéro zéro');
    expect(phoneDigits('0671829477')).toBe('06 71 82 94 77');
  });
});
