// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { setStorageScope } from '../../persistence/storage';
import {
  MAX_RECENT_RESOURCES,
  clearRecentResources,
  getRecentResources,
  recordRecentResource,
} from '../recentResources';

beforeEach(() => {
  localStorage.clear();
  setStorageScope('user-1');
});

describe('recentResources', () => {
  it('records, deduplicates, and orders newest first up to MAX_RECENT_RESOURCES', () => {
    for (let i = 1; i <= MAX_RECENT_RESOURCES + 2; i++) {
      recordRecentResource({ path: `/grammar/point-${i}`, title: `Point ${i}`, group: 'Grammar' }, i * 1000);
    }

    const list = getRecentResources();
    expect(list).toHaveLength(MAX_RECENT_RESOURCES);
    expect(list[0].path).toBe(`/grammar/point-${MAX_RECENT_RESOURCES + 2}`);
    expect(list[MAX_RECENT_RESOURCES - 1].path).toBe('/grammar/point-3');

    // Re-opening an older item promotes it to the front without duplicating it.
    recordRecentResource({ path: '/grammar/point-3', title: 'Point 3', group: 'Grammar' }, 99999);
    const updated = getRecentResources();
    expect(updated).toHaveLength(MAX_RECENT_RESOURCES);
    expect(updated[0].path).toBe('/grammar/point-3');
    expect(updated.filter((r) => r.path === '/grammar/point-3')).toHaveLength(1);
  });

  it('ignores non-resource routes and strips query/hash fragments', () => {
    recordRecentResource({ path: '/', title: 'Home' });
    recordRecentResource({ path: '/welcome', title: 'Welcome' });
    recordRecentResource({ path: '/resources', title: 'Resources' });
    recordRecentResource({ path: '/grammar/etre-avoir-present?ref=home#top', title: 'Être and Avoir' });

    const list = getRecentResources();
    expect(list).toHaveLength(1);
    expect(list[0].path).toBe('/grammar/etre-avoir-present');
  });

  it('isolates recent resources per account scope and clears cleanly', () => {
    recordRecentResource({ path: '/words', title: 'Vocabulary Atlas' });
    setStorageScope('user-2');
    expect(getRecentResources()).toEqual([]);

    setStorageScope('user-1');
    expect(getRecentResources()).toHaveLength(1);
    clearRecentResources();
    expect(getRecentResources()).toEqual([]);
  });
});
