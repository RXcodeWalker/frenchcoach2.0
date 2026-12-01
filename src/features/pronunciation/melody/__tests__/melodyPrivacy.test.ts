/**
 * ADR 0018 rule 2: Melody Mirror keeps nothing and sends nothing measured from
 * the voice. Its only network read is the public native recording.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIR = join(__dirname, '..');
/** Code only: doc comments may name what the file deliberately never does. */
const stripComments = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const SOURCES = readdirSync(DIR).filter((f) => /\.tsx?$/.test(f)).map((f) => [f, stripComments(readFileSync(join(DIR, f), 'utf8'))] as const);

describe('Melody Mirror privacy', () => {
  it('scans the feature', () => {
    expect(SOURCES.map(([f]) => f)).toContain('MelodyMirror.tsx');
  });

  it('writes no storage and builds no upload', () => {
    const banned = /localStorage|sessionStorage|indexedDB|storageSet|FormData|sendBeacon|labStore|recordLabTake|dispatch\(|console\.|captureError/;
    expect(SOURCES.filter(([, t]) => banned.test(t)).map(([f]) => f)).toEqual([]);
  });

  it('fetches only in melodyAudio.ts, and only the recorded line', () => {
    expect(SOURCES.filter(([, t]) => /\bfetch\(/.test(t)).map(([f]) => f)).toEqual(['melodyAudio.ts']);
    const audio = SOURCES.find(([f]) => f === 'melodyAudio.ts')![1];
    expect(audio).toMatch(/recordedLineUrl\(/);
    expect(audio).not.toMatch(/method:\s*['"]POST|synthesize|sentenceVoice|native-voice['"`]/);
  });

  it('its one analytics event carries no properties', () => {
    const calls = SOURCES.flatMap(([, t]) => [...t.matchAll(/track\(([^)]*)\)/g)].map((m) => m[1]));
    expect(calls.length).toBeGreaterThan(0);
    expect(new Set(calls)).toEqual(new Set(["{ name: 'melody_mirror_take', props: {} }"]));
  });
});
