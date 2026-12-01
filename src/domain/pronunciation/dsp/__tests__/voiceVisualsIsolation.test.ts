/**
 * ADR 0018 rule 3: the voice DSP and Melody Mirror never reach marking, and
 * they are loaded lazily — no app file imports them statically (only types,
 * and the number-only `dsp/config`), except the one loader.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const REPO_ROOT = join(__dirname, '../../../../..');
const SCORED_PIPELINE_DIRS = ['src/domain/igcse', 'scripts/scoring', 'server'];
const VOICE_DIRS = ['src/domain/pronunciation/dsp', 'src/domain/pronunciation/melody'];
/** The only file allowed to load the voice modules (dynamically). */
const LOADER = 'src/features/pronunciation/melody/loadMelody.ts';

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...sourceFiles(full));
    else if (/\.(tsx?|js|mjs)$/.test(entry)) out.push(full);
  }
  return out;
}

const nonTest = (files: string[]) => files.filter((f) => !/__tests__|\.test\.tsx?$/.test(f));
const rel = (f: string) => relative(REPO_ROOT, f).split('\\').join('/');

describe('voice visuals isolation', () => {
  for (const dir of SCORED_PIPELINE_DIRS) {
    it(`no non-test file under ${dir} references the voice DSP or Melody Mirror`, () => {
      const files = nonTest(sourceFiles(join(REPO_ROOT, dir)));
      expect(files.length).toBeGreaterThan(0);
      expect(files.filter((f) => /pronunciation\/(dsp|melody)|melodyMirror|features\/pronunciation\/melody/.test(readFileSync(f, 'utf8'))).map(rel)).toEqual([]);
    });
  }

  it('the voice modules import nothing from the engine, exam feedback or the app layers', () => {
    const files = VOICE_DIRS.flatMap((d) => nonTest(sourceFiles(join(REPO_ROOT, d))));
    expect(files.length).toBeGreaterThan(0);
    const offenders = files.filter((f) =>
      /from\s+['"][^'"]*(igcse|examFeedback|services|screens|features|components|context|lib)\//.test(readFileSync(f, 'utf8')),
    );
    expect(offenders.map(rel)).toEqual([]);
  });

  it('only the loader reaches the voice code at run time (everything else imports types or dsp/config only)', () => {
    const files = nonTest(sourceFiles(join(REPO_ROOT, 'src'))).filter((f) => !VOICE_DIRS.some((d) => rel(f).startsWith(d)));
    const valueImport = /^\s*import\s+(?!type\b)[^;]*from\s+['"][^'"]*domain\/pronunciation\/(dsp\/(?!config['"])|melody\/)/m;
    const dynamicImport = /import\(\s*['"][^'"]*domain\/pronunciation\/(dsp|melody)\//;
    expect(files.filter((f) => valueImport.test(readFileSync(f, 'utf8'))).map(rel)).toEqual([]);
    expect(files.filter((f) => dynamicImport.test(readFileSync(f, 'utf8'))).map(rel)).toEqual([LOADER]);
  });
});
