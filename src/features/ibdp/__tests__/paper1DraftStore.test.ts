// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { setStorageScope } from '../../../services/persistence/storage';
import {
  PAPER1_MAX_CHARS, discardPaper1Draft, loadPaper1Draft, paper1DraftRaw, parsePaper1Draft, paper1DraftUnreadable, resetPaper1DraftStoreForTests,
  savePaper1Draft, subscribePaper1Draft, type Paper1Draft,
} from '../paper1DraftStore';

const KEY = 'frenchCoach_ibdpPaper1Draft::user-1';
const draft = (over: Partial<Paper1Draft> = {}): Paper1Draft => ({ level: 'SL', taskId: 'p1-identities-sl-01', textTypeId: 'blog', text: 'Bonjour à tous', elapsedSec: 12, ...over });

beforeEach(() => { localStorage.clear(); resetPaper1DraftStoreForTests(); setStorageScope('user-1'); });

describe('paper1DraftStore', () => {
  it('saves under the account-scoped key, loads it back and keeps the value stable between changes', () => {
    expect(loadPaper1Draft()).toBeNull();
    expect(savePaper1Draft(draft())).toBe(true);
    expect(JSON.parse(localStorage.getItem(KEY) ?? 'null')).toEqual(draft());
    expect(loadPaper1Draft()).toEqual(draft());
    expect(loadPaper1Draft()).toBe(loadPaper1Draft());
    expect(localStorage.getItem('frenchCoach_ibdpPaper1Draft')).toBeNull();
  });

  it('keeps one draft: a second save replaces the first', () => {
    savePaper1Draft(draft());
    savePaper1Draft(draft({ taskId: 'p1-identities-sl-02', text: 'autre' }));
    expect(loadPaper1Draft()?.taskId).toBe('p1-identities-sl-02');
  });

  it('is strict: a wrong shape, a long text or a bad time is not a draft and is not saved', () => {
    for (const bad of [null, [], 'x', {}, draft({ level: 'XL' as never }), draft({ text: 'a'.repeat(PAPER1_MAX_CHARS + 1) }), draft({ elapsedSec: -1 }), draft({ elapsedSec: 1.5 }), draft({ taskId: '' })]) {
      expect(parsePaper1Draft(bad)).toBeNull();
    }
    expect(savePaper1Draft(draft({ text: 'a'.repeat(PAPER1_MAX_CHARS + 1) }))).toBe(false);
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(parsePaper1Draft(draft({ text: 'a'.repeat(PAPER1_MAX_CHARS) }))).not.toBeNull();
  });

  it('refuses to write over a stored value it cannot read, leaving it byte for byte', () => {
    for (const raw of ['{not json', '[1,2]', '"x"', JSON.stringify({ level: 'SL' })]) {
      localStorage.setItem(KEY, raw);
      resetPaper1DraftStoreForTests();
      expect(paper1DraftUnreadable()).toBe(true);
      expect(savePaper1Draft(draft())).toBe(false);
      expect(localStorage.getItem(KEY)).toBe(raw);
    }
  });

  it('only the learner’s own discard clears an unreadable value', () => {
    localStorage.setItem(KEY, '{not json');
    expect(discardPaper1Draft()).toBe(true);
    expect(localStorage.getItem(KEY)).toBeNull();
    expect(paper1DraftUnreadable()).toBe(false);
    expect(savePaper1Draft(draft())).toBe(true);
  });

  it('reports a save that did not stick (storage full) as false and keeps the earlier draft', () => {
    savePaper1Draft(draft());
    const before = localStorage.getItem(KEY);
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
    try { expect(savePaper1Draft(draft({ text: 'plus long' }))).toBe(false); } finally { spy.mockRestore(); }
    expect(localStorage.getItem(KEY)).toBe(before);
    expect(loadPaper1Draft()?.text).toBe('Bonjour à tous');
  });

  it('a write that reads back differently is false', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {});
    try { expect(savePaper1Draft(draft())).toBe(false); } finally { spy.mockRestore(); }
  });

  it('is scoped per account', () => {
    savePaper1Draft(draft());
    setStorageScope('user-2');
    resetPaper1DraftStoreForTests();
    expect(loadPaper1Draft()).toBeNull();
    setStorageScope('user-1');
    expect(loadPaper1Draft()).toEqual(draft());
  });

  it('follows another tab’s change and its own saves; unsubscribe stops it', () => {
    const l = vi.fn();
    const off = subscribePaper1Draft(l);
    savePaper1Draft(draft());
    expect(l).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
    expect(l).toHaveBeenCalledTimes(2);
    window.dispatchEvent(new StorageEvent('storage', { key: 'frenchCoach_other::user-1' }));
    expect(l).toHaveBeenCalledTimes(2);
    off();
    window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
    expect(l).toHaveBeenCalledTimes(2);
    localStorage.setItem(KEY, JSON.stringify(draft({ text: 'ailleurs' })));
    expect(loadPaper1Draft()?.text).toBe('ailleurs');
  });
});

describe('paper1DraftStore — conditional save', () => {
  it('writes only over the value the caller last saw; a changed or discarded value is left alone', () => {
    expect(savePaper1Draft(draft(), null)).toBe(true);
    const mine = paper1DraftRaw();
    expect(savePaper1Draft(draft({ text: 'v2' }), mine)).toBe(true);
    const stale = mine; // another tab has since written
    expect(savePaper1Draft(draft({ text: 'v3' }), stale)).toBe(false);
    expect(loadPaper1Draft()?.text).toBe('v2');
    discardPaper1Draft();
    expect(savePaper1Draft(draft({ text: 'v4' }), paper1DraftRaw() === null ? 'x' : null)).toBe(false);
    expect(loadPaper1Draft()).toBeNull();
    expect(savePaper1Draft(draft({ text: 'first' }), null)).toBe(true);
    expect(savePaper1Draft(draft({ text: 'again' }), null)).toBe(false);
  });
});
