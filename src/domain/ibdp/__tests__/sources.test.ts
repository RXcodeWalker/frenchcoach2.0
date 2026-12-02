/**
 * Source discipline (ADR 0019 rule 3): every quote cites a real guide page, every unsourced
 * reference points at a listed item, and the unsourced list only changes on purpose.
 */
import { describe, expect, it } from 'vitest';
import { LB2020_GUIDE, UNSOURCED, UNSOURCED_IDS, type SourceRef } from '../index';
import { collectExactQuotes } from '../exactQuotes';
import * as data from '../index';

function allSourceRefs(value: unknown, out: SourceRef[] = []): SourceRef[] {
  if (Array.isArray(value)) value.forEach((item) => allSourceRefs(item, out));
  else if (typeof value === 'object' && value !== null) {
    const kind = (value as { kind?: unknown }).kind;
    if (kind === 'guide' || kind === 'unsourced') out.push(value as SourceRef);
    else Object.values(value).forEach((child) => allSourceRefs(child, out));
  }
  return out;
}

describe('IB DP French B sources', () => {
  const quotes = collectExactQuotes();
  const refs = allSourceRefs(Object.values(data).filter((v) => typeof v !== 'function'));

  it('collects the verbatim quotes (a sharp drop means a data module fell out of exactQuotes.ts)', () => {
    expect(quotes.length).toBeGreaterThan(550);
    for (const quote of quotes) expect(quote.text.trim().length, quote.path).toBeGreaterThan(0);
  });

  it('cites only pages inside the guide body, in order', () => {
    const [first, last] = LB2020_GUIDE.pages;
    for (const ref of refs) {
      if (ref.kind !== 'guide') continue;
      expect(ref.page).toBeGreaterThanOrEqual(first);
      expect(ref.pageEnd ?? ref.page).toBeLessThanOrEqual(last);
      expect(ref.pageEnd ?? ref.page).toBeGreaterThanOrEqual(ref.page);
    }
  });

  it('points every unsourced reference at a listed item, and every listed item is used', () => {
    const used = new Set(refs.filter((r) => r.kind === 'unsourced').map((r) => (r as { id: string }).id));
    for (const id of used) expect(UNSOURCED_IDS).toContain(id);
    for (const id of UNSOURCED_IDS) expect(used.has(id), `${id} is listed but never referenced`).toBe(true);
  });

  it('freezes the unsourced list — resolving or adding an item is a deliberate change', () => {
    expect(UNSOURCED_IDS).toEqual([
      'french-b-sl-and-hl',
      'theme-names-fr',
      'lb2020-last-session',
      'lb2029-timeline',
      'lb2029-changes',
      'paper2-audio-conduct',
      'paper2-item-types',
      'paper1-word-range-enforcement',
      'grade-boundaries',
      'lb2020-latest-update',
    ]);
    for (const item of UNSOURCED) {
      expect(item.evidence.length).toBeGreaterThan(0);
      expect(item.resolvedBy.length).toBeGreaterThan(0);
    }
  });
});
