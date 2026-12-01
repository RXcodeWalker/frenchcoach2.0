import { readFileSync } from 'node:fs';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  HUB_PATH,
  LEAF_PATHS,
  LISTENING_HUB_PATH,
  LISTENING_TRACKS,
  getListeningTrack,
  getSeoForPath,
  getTracksByLevel,
  listeningPath,
} from '../index';

const DATA_DIR = fileURLToPath(new URL('..', import.meta.url));
const SCREEN_DIR = fileURLToPath(new URL('../../../../screens/reference/listening', import.meta.url));

function allTsFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== '__tests__') out.push(...allTsFiles(full));
    } else if (/\.tsx?$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

describe('Listening Library data & SEO contract', () => {
  it('contains 15 graded tracks balanced across A1, A2, and B1', () => {
    expect(LISTENING_TRACKS).toHaveLength(15);
    expect(getTracksByLevel('A1')).toHaveLength(5);
    expect(getTracksByLevel('A2')).toHaveLength(5);
    expect(getTracksByLevel('B1')).toHaveLength(5);
  });

  it('has unique, URL-safe slugs and matching LEAF_PATHS', () => {
    expect(HUB_PATH).toBe('/listening');
    const slugs = LISTENING_TRACKS.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) {
      expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(getListeningTrack(s)?.slug).toBe(s);
    }
    expect(LEAF_PATHS).toEqual(slugs.map(listeningPath));
  });

  it.each(LISTENING_TRACKS.map((t) => [t.slug, t] as const))(
    '%s: valid speakers, lines, key phrases, questions, and related slugs',
    (_slug, track) => {
      const speakerIds = new Set(track.speakers.map((s) => s.id));
      expect(track.speakers.length).toBeGreaterThanOrEqual(1);
      for (const s of track.speakers) {
        expect(s.pitch).toBeGreaterThanOrEqual(0.7);
        expect(s.pitch).toBeLessThanOrEqual(1.3);
        expect(s.rateOffset).toBeGreaterThanOrEqual(0.8);
        expect(s.rateOffset).toBeLessThanOrEqual(1.2);
      }

      expect(track.lines.length).toBeGreaterThanOrEqual(6);
      for (const line of track.lines) {
        expect(speakerIds.has(line.speaker), `${track.slug}: unknown speaker ${line.speaker}`).toBe(true);
        expect(line.fr.trim().length).toBeGreaterThan(5);
        expect(line.en.trim().length).toBeGreaterThan(5);
      }

      expect(track.keyPhrases.length).toBeGreaterThanOrEqual(4);
      expect(track.questions.length).toBeGreaterThanOrEqual(3);
      for (const q of track.questions) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanation.length).toBeGreaterThan(10);
      }

      expect(track.related.length).toBeGreaterThanOrEqual(2);
      for (const rel of track.related) {
        expect(rel).not.toBe(track.slug);
        expect(getListeningTrack(rel), `${track.slug} related ${rel}`).toBeDefined();
      }
    },
  );

  it('produces valid, unique, stable SEO metadata for hub and every leaf path', () => {
    const allPaths = [LISTENING_HUB_PATH, ...LEAF_PATHS];
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const path of allPaths) {
      const seo = getSeoForPath(path);
      expect(seo, path).toBeDefined();
      expect(getSeoForPath(path)).toBe(seo);
      expect(seo!.canonicalPath).toBe(path);
      expect(seo!.robots).toBe('index, follow');
      expect(seo!.title.length, `${path} title`).toBeLessThanOrEqual(75);
      expect(seo!.description.length, `${path} description`).toBeGreaterThanOrEqual(80);
      expect(seo!.description.length, `${path} description`).toBeLessThanOrEqual(190);
      expect(titles.has(seo!.title), `duplicate title: ${seo!.title}`).toBe(false);
      expect(descriptions.has(seo!.description), `duplicate desc: ${path}`).toBe(false);
      titles.add(seo!.title);
      descriptions.add(seo!.description);

      const crumbs = seo!.jsonLd?.find((b) => b['@type'] === 'BreadcrumbList') as
        | { itemListElement: { item: string }[] }
        | undefined;
      expect(crumbs, `${path} BreadcrumbList`).toBeDefined();
      const last = crumbs!.itemListElement[crumbs!.itemListElement.length - 1];
      expect(last.item.endsWith(path), `${path} last crumb`).toBe(true);
    }

    expect(getSeoForPath('/listening/no-such-track')).toBeUndefined();
  });

  it('never imports Learn, exam, or past-paper banks', () => {
    const forbidden = [/data\/questions/, /data\/exam/, /data\/topics/, /data\/storyCards/, /data\/rolePlayDrill/];
    for (const file of [...allTsFiles(DATA_DIR), ...allTsFiles(SCREEN_DIR)]) {
      const src = readFileSync(file, 'utf-8');
      for (const re of forbidden) {
        expect(src, `${file} matches ${re}`).not.toMatch(re);
      }
    }
  });
});
