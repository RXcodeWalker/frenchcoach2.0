// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { setStorageScope } from '../../../services/persistence/storage';
import {
  addLibraryExtract, addLibraryWork, loadExtractLibrary, removeLibraryExtract, removeLibraryWork, resetExtractStoreForTests,
  subscribeExtractLibrary, updateLibraryExtract, updateLibraryWork,
} from '../extractStore';
import type { IbdpExtract, IbdpWork } from '../extracts';

const para = (n: number) => Array.from({ length: n }, (_, i) => `m${i % 10}`).join(' ');
const work = (id: string, title = 'Une œuvre'): IbdpWork => ({ id, title, author: 'Une autrice' });
const extract = (id: string, workId: string, words = 200): IbdpExtract => ({ id, workId, label: 'Début', text: para(words) });
const KEY = 'frenchCoach_ibdpExtracts::user-1';
const stored = () => JSON.parse(localStorage.getItem(KEY) ?? 'null');

beforeEach(() => { localStorage.clear(); resetExtractStoreForTests(); setStorageScope('user-1'); });

describe('extractStore', () => {
  it('loads nothing when nothing or garbage is stored, and keeps what is valid when one record is bad', () => {
    expect(loadExtractLibrary()).toBeNull();
    localStorage.setItem(KEY, '{not json');
    expect(loadExtractLibrary()).toBeNull();
    localStorage.setItem(KEY, JSON.stringify({ works: [work('w1')], extracts: [{ id: 'e', workId: 'w1', label: '', text: 'trop court' }, extract('e2', 'w1')] }));
    expect(loadExtractLibrary()?.extracts.map((e) => e.id)).toEqual(['e2']);
  });

  it('refuses to write over a stored value it cannot read, leaving it byte for byte', () => {
    for (const raw of ['{not json', '[1,2]', '"x"', JSON.stringify({ works: 'x' })]) {
      localStorage.setItem(KEY, raw);
      resetExtractStoreForTests();
      expect(addLibraryWork(work('w1'))).toBe(false);
      expect(removeLibraryWork('w1')).toBe(false);
      expect(localStorage.getItem(KEY)).toBe(raw);
    }
  });

  it('reports a save that did not stick (storage full) as false and keeps nothing new', () => {
    addLibraryWork(work('w1'));
    const before = localStorage.getItem(KEY);
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
    try {
      expect(addLibraryExtract(extract('e1', 'w1'))).toBe(false);
      expect(addLibraryWork(work('w2', 'B'))).toBe(false);
    } finally { spy.mockRestore(); }
    expect(localStorage.getItem(KEY)).toBe(before);
    expect(loadExtractLibrary()?.extracts).toEqual([]);
  });

  it('a stale edit from another tab’s state (work gone meanwhile) is false', () => {
    addLibraryWork(work('w1'));
    localStorage.setItem(KEY, JSON.stringify({ works: [work('w2', 'B')], extracts: [] }));
    expect(addLibraryExtract(extract('e1', 'w1'))).toBe(false);
    expect(updateLibraryWork(work('w1'))).toBe(false);
  });

  it('persists valid edits under the account-scoped key and keeps the value stable between changes', () => {
    expect(addLibraryWork(work('w1'))).toBe(true);
    expect(addLibraryExtract(extract('e1', 'w1'))).toBe(true);
    expect(loadExtractLibrary()).toBe(loadExtractLibrary());
    expect(stored()).toEqual(loadExtractLibrary());
    expect(updateLibraryExtract({ ...extract('e1', 'w1', 220), label: 'Milieu' })).toBe(true);
    expect(updateLibraryWork({ ...work('w1'), title: 'Nouveau' })).toBe(true);
    expect(loadExtractLibrary()?.works[0].title).toBe('Nouveau');
    expect(loadExtractLibrary()?.extracts[0].label).toBe('Milieu');
    expect(removeLibraryExtract('e1')).toBe(true);
    expect(removeLibraryWork('w1')).toBe(true);
    expect(loadExtractLibrary()).toBeNull();
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('treats every invalid edit as a no-op that writes nothing and notifies nobody', () => {
    addLibraryWork(work('w1'));
    const before = localStorage.getItem(KEY);
    const listener = vi.fn();
    subscribeExtractLibrary(listener);
    const results = [
      addLibraryExtract(extract('e1', 'w1', 149)),
      addLibraryExtract(extract('e1', 'w1', 451)),
      addLibraryExtract({ ...extract('e1', 'w1'), text: Array.from({ length: 160 }, () => 'abcdefghijklmnopqrst').join(' ') }),
      addLibraryExtract(extract('e1', 'nope')),
      addLibraryExtract({ ...extract('e1', 'w1'), label: 'x'.repeat(61) }),
      addLibraryWork({ ...work('w1'), title: 'doublon' }),
      addLibraryWork({ ...work('w9'), title: ' ' }),
      addLibraryWork({ ...work('w9'), title: 'x'.repeat(121) }),
      addLibraryWork({ ...work('w9'), author: 'x'.repeat(81) }),
      updateLibraryWork(work('absent')),
      updateLibraryExtract(extract('absent', 'w1')),
      removeLibraryWork('absent'),
      removeLibraryExtract('absent'),
    ];
    expect(results.every((r) => r === false)).toBe(true);
    expect(localStorage.getItem(KEY)).toBe(before);
    expect(listener).not.toHaveBeenCalled();
  });

  it('refuses a third work and a seventh extract in one work', () => {
    addLibraryWork(work('w1'));
    addLibraryWork(work('w2', 'B'));
    expect(addLibraryWork(work('w3', 'C'))).toBe(false);
    for (let i = 0; i < 6; i++) expect(addLibraryExtract(extract(`e${i}`, 'w1'))).toBe(true);
    expect(addLibraryExtract(extract('e7', 'w1'))).toBe(false);
    expect(addLibraryExtract(extract('e8', 'w2'))).toBe(true);
  });

  it('notifies subscribers on an edit and follows another tab’s write to the scoped key (and only that key)', () => {
    const listener = vi.fn();
    const off = subscribeExtractLibrary(listener);
    addLibraryWork(work('w1'));
    expect(listener).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new StorageEvent('storage', { key: 'frenchCoach_other::user-1' }));
    expect(listener).toHaveBeenCalledTimes(1);
    localStorage.setItem(KEY, JSON.stringify({ works: [work('w2', 'Autre')], extracts: [] }));
    window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
    expect(listener).toHaveBeenCalledTimes(2);
    expect(loadExtractLibrary()?.works[0].id).toBe('w2');
    off();
    window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('is account-scoped: another account sees nothing, and switching back sees the first account’s library', () => {
    addLibraryWork(work('w1'));
    setStorageScope('user-2');
    expect(loadExtractLibrary()).toBeNull();
    addLibraryWork(work('w2', 'Autre'));
    expect(JSON.parse(localStorage.getItem('frenchCoach_ibdpExtracts::user-2') ?? 'null').works[0].id).toBe('w2');
    setStorageScope('user-1');
    expect(loadExtractLibrary()?.works[0].id).toBe('w1');
  });
});
