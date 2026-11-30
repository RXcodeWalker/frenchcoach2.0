import { describe, expect, it } from 'vitest';
import {
  TIMELINE_LIMITS,
  dayDiff,
  evictionSuspected,
  groupBySentence,
  isTakeMeta,
  nextMarker,
  pairedCount,
  parseMarker,
  pickPair,
  pickRevisit,
  planKeep,
  revisitState,
  sentenceKey,
  type TakeMeta,
} from '../takeTimeline';

let n = 0;
const take = (text: string, day: string, bytes = 1000): TakeMeta => ({
  id: `t${++n}`,
  sentenceKey: sentenceKey(text),
  text,
  day,
  bytes,
  mime: 'audio/webm',
});

/** Adds takes one after another through `planKeep`, as the store does. */
function keepAll(takes: TakeMeta[]): TakeMeta[] {
  let kept: TakeMeta[] = [];
  for (const t of takes) kept = planKeep(kept, t).keep;
  return kept;
}

const day = (i: number) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);

describe('sentenceKey', () => {
  it('folds case, apostrophes, spacing and end punctuation, but not words', () => {
    const a = sentenceKey("J’aime  le Pain.");
    expect(a).toBe(sentenceKey("j'aime le pain"));
    expect(a).toBe(sentenceKey("J'aime le pain !"));
    expect(a).not.toBe(sentenceKey("J'aime le vin"));
  });
  it('keeps accents (they are different letters) and composes them', () => {
    expect(sentenceKey('Tre\u0300s bien')).toBe(sentenceKey('Très bien'));
    expect(sentenceKey('Tres bien')).not.toBe(sentenceKey('Très bien'));
  });
});

describe('planKeep — one take per sentence per day', () => {
  it('a later take on the same day replaces the earlier one', () => {
    const first = take('Bonjour.', '2026-09-14');
    const second = take('Bonjour.', '2026-09-14');
    const plan = planKeep([first], second);
    expect(plan.keep.map((t) => t.id)).toEqual([second.id]);
    expect(plan.drop.map((t) => t.id)).toEqual([first.id]);
  });
  it('keeps the same sentence on different days, and different sentences on one day', () => {
    const kept = keepAll([take('Bonjour.', '2026-09-14'), take('Bonjour.', '2026-10-14'), take('Merci.', '2026-10-14')]);
    expect(kept).toHaveLength(3);
  });
});

describe('planKeep — first ever + latest + spread, at most six per sentence', () => {
  it('never drops the first or the latest, and keeps the spread', () => {
    const days = [0, 1, 2, 3, 4, 5, 6, 30, 60, 61];
    const all = days.map((d) => take('Bonjour.', day(d)));
    const kept = keepAll(all);
    expect(kept).toHaveLength(TIMELINE_LIMITS.perSentence);
    const keptDays = kept.map((t) => t.day).sort();
    expect(keptDays[0]).toBe(day(0));
    expect(keptDays[keptDays.length - 1]).toBe(day(61));
    // the long gaps survive: the thin step removes the take that costs the least spread
    expect(keptDays).toContain(day(30));
    expect(keptDays).toContain(day(60));
  });
  it('the first take survives any number of later takes', () => {
    const all = Array.from({ length: 40 }, (_, i) => take('Bonjour.', day(i * 3)));
    const kept = keepAll(all);
    expect(kept.some((t) => t.id === all[0].id)).toBe(true);
    expect(kept.some((t) => t.id === all[39].id)).toBe(true);
    expect(kept.length).toBeLessThanOrEqual(TIMELINE_LIMITS.perSentence);
  });
});

describe('planKeep — account caps', () => {
  it('drops the least recently practised sentence past the sentence cap, never the one just said', () => {
    const all = Array.from({ length: TIMELINE_LIMITS.sentences + 2 }, (_, i) => take(`Phrase numéro ${i}.`, day(i)));
    const kept = keepAll(all);
    const keys = new Set(kept.map((t) => t.sentenceKey));
    expect(keys.size).toBe(TIMELINE_LIMITS.sentences);
    expect(keys.has(sentenceKey('Phrase numéro 0.'))).toBe(false);
    expect(keys.has(sentenceKey(`Phrase numéro ${TIMELINE_LIMITS.sentences + 1}.`))).toBe(true);
  });
  it('past the byte cap drops the oldest unpinned take first, keeping every sentence’s first', () => {
    const big = Math.floor(TIMELINE_LIMITS.totalBytes / 4);
    const a1 = take('Bonjour.', day(0), big);
    const a2 = take('Bonjour.', day(10), big);
    const b1 = take('Merci.', day(11), big);
    const a3 = take('Bonjour.', day(20), big);
    const a4 = take('Bonjour.', day(30), big);
    const kept = keepAll([a1, a2, b1, a3, a4]);
    expect(kept.reduce((s, t) => s + t.bytes, 0)).toBeLessThanOrEqual(TIMELINE_LIMITS.totalBytes);
    const ids = kept.map((t) => t.id);
    expect(ids).toContain(a1.id); // pinned: Bonjour's first
    expect(ids).toContain(b1.id); // pinned: Merci's first
    expect(ids).toContain(a4.id); // just said
    expect(ids).not.toContain(a2.id); // oldest unpinned
  });
  it('refuses the incoming take rather than break the cap when nothing else can go', () => {
    const plan = planKeep([], take('Bonjour.', day(0), TIMELINE_LIMITS.totalBytes + 1));
    expect(plan.keep).toEqual([]);
    expect(plan.drop).toHaveLength(1);
  });
});

describe('groupBySentence / pickPair / revisitState', () => {
  const takes = [take('Bonjour.', '2026-09-14'), take('Bonjour.', '2026-11-20'), take('Merci.', '2026-11-25')];
  it('groups, oldest first within a sentence and the most recently practised sentence first', () => {
    const groups = groupBySentence(takes);
    expect(groups.map((g) => g.text)).toEqual(['Merci.', 'Bonjour.']);
    expect(groups[1].takes.map((t) => t.day)).toEqual(['2026-09-14', '2026-11-20']);
  });
  it('pairs the first ever with the latest, and only across different days', () => {
    const [merci, bonjour] = groupBySentence(takes);
    expect(pickPair(merci)).toBeNull();
    expect(pickPair(bonjour)).toMatchObject({ first: { day: '2026-09-14' }, latest: { day: '2026-11-20' } });
    expect(pairedCount(takes)).toBe(1);
  });
  it('says a sentence is due again after two weeks', () => {
    const [merci, bonjour] = groupBySentence(takes);
    expect(revisitState(merci, '2026-11-29')).toEqual({ daysSince: 4, due: false });
    expect(revisitState(bonjour, '2026-12-04')).toEqual({ daysSince: 14, due: true });
  });
  it('counts whole calendar days', () => {
    expect(dayDiff('2026-09-14', '2026-11-29')).toBe(76);
    expect(dayDiff('2026-03-28', '2026-03-30')).toBe(2);
  });
});

describe('the eviction marker', () => {
  const kept = [take('Bonjour.', '2026-09-14')];
  it('records a count and the first day, and clears once nothing is kept', () => {
    const m1 = nextMarker(null, kept, '2026-09-14');
    expect(m1).toEqual({ version: 1, count: 1, keptSince: '2026-09-14' });
    expect(nextMarker(m1, [...kept, take('Merci.', '2026-10-01')], '2026-10-01')).toEqual({ version: 1, count: 2, keptSince: '2026-09-14' });
    expect(nextMarker(m1, [], '2026-10-01')).toBeNull();
  });
  it('suspects eviction only when the marker says takes were kept and none are there', () => {
    const marker = nextMarker(null, kept, '2026-09-14');
    expect(evictionSuspected(marker, [])).toBe(true);
    expect(evictionSuspected(marker, kept)).toBe(false);
    expect(evictionSuspected(null, [])).toBe(false);
  });
  it('rejects a malformed marker', () => {
    expect(parseMarker({ version: 2, count: 1, keptSince: '2026-09-14' })).toBeNull();
    expect(parseMarker({ version: 1, count: -1, keptSince: '2026-09-14' })).toBeNull();
    expect(parseMarker({ version: 1, count: 1, keptSince: 'yesterday' })).toBeNull();
    expect(parseMarker('x')).toBeNull();
  });
  it('validates stored metadata', () => {
    expect(isTakeMeta(kept[0])).toBe(true);
    expect(isTakeMeta({ ...kept[0], day: 'soon' })).toBe(false);
    expect(isTakeMeta({ ...kept[0], bytes: 0 })).toBe(false);
    expect(isTakeMeta(null)).toBe(false);
  });
});

describe('what a take carries', () => {
  it('has no score, count, colour or verdict field', () => {
    expect(Object.keys(take('Bonjour.', '2026-09-14')).sort()).toEqual(['bytes', 'day', 'id', 'mime', 'sentenceKey', 'text']);
  });
});

describe('pickRevisit', () => {
  it('picks the due sentence gone longest, and nothing when none is due or nothing is kept', () => {
    const takes = [take('Bonjour.', '2026-09-14'), take('Merci.', '2026-10-20'), take('Salut.', '2026-11-25')];
    expect(pickRevisit(takes, '2026-11-30')).toEqual({ text: 'Bonjour.', daysSince: 77 });
    expect(pickRevisit([take('Salut.', '2026-11-25')], '2026-11-30')).toBeNull();
    expect(pickRevisit([], '2026-11-30')).toBeNull();
  });
});
