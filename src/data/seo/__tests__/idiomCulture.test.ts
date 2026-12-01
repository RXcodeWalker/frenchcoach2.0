import { describe, expect, it } from 'vitest';
import { IDIOM_PAGES } from '../idioms';
import { CULTURE_PAGES } from '../culture';

describe('idiom and culture library data', () => {
  it('idiom slugs are unique and related links resolve', () => {
    const slugs = new Set(IDIOM_PAGES.map((p) => p.slug));
    expect(slugs.size).toBe(IDIOM_PAGES.length);
    expect(IDIOM_PAGES.length).toBeGreaterThanOrEqual(12);
    for (const page of IDIOM_PAGES) {
      for (const rel of page.related) {
        expect(slugs.has(rel), `${page.slug} → missing related ${rel}`).toBe(true);
      }
    }
  });

  it('culture slugs are unique and related links resolve', () => {
    const slugs = new Set(CULTURE_PAGES.map((p) => p.slug));
    expect(slugs.size).toBe(CULTURE_PAGES.length);
    expect(CULTURE_PAGES.length).toBe(6);
    for (const page of CULTURE_PAGES) {
      expect(page.sections.length).toBeGreaterThanOrEqual(3);
      for (const rel of page.related) {
        expect(slugs.has(rel), `${page.slug} → missing related ${rel}`).toBe(true);
      }
    }
  });

  it('slang and verlan idioms warn they are not exam-safe in copy', () => {
    const informal = IDIOM_PAGES.filter((p) => p.register === 'slang' || p.register === 'verlan');
    expect(informal.length).toBeGreaterThanOrEqual(2);
    for (const p of informal) {
      expect(p.origin.toLowerCase()).not.toMatch(/exam bank|learn bank|past paper/);
    }
  });
});