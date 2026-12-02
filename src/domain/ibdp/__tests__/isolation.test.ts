/**
 * ADR 0019 rule 2: src/domain/ibdp/ imports nothing outside itself (not even transitively), and
 * the 0520 scored pipeline never imports it. Two programmes, no shared abstraction (ADR 0001).
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '../../../..');
const IBDP_DIR = join(ROOT, 'src/domain/ibdp');
const SCORED_DIRS = ['src/domain/igcse', 'scripts/scoring', 'server'].map((d) => join(ROOT, d));

function sourceFiles(dir: string, includeTests = false): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === '__tests__' && !includeTests ? [] : sourceFiles(path, includeTests);
    return /\.tsx?$/.test(name) && (includeTests || !/\.test\.tsx?$/.test(name)) ? [path] : [];
  });
}

const IMPORT = /(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;

function imports(file: string): string[] {
  return [...readFileSync(file, 'utf8').matchAll(IMPORT)].map((m) => m[1] ?? m[2]);
}

function resolveImport(from: string, spec: string): string | null {
  if (!spec.startsWith('.')) return null;
  const base = resolve(dirname(from), spec);
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts'), join(base, 'index.tsx')]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  throw new Error(`Cannot resolve ${spec} from ${relative(ROOT, from)}`);
}

describe('IB DP French B isolation (ADR 0019)', () => {
  it('src/domain/ibdp reaches no file outside itself and uses no packages', () => {
    const files = sourceFiles(IBDP_DIR);
    expect(files.length).toBeGreaterThan(8);
    const outside: string[] = [];
    for (const file of files) {
      for (const spec of imports(file)) {
        const target = resolveImport(file, spec);
        if (target === null) outside.push(`${relative(ROOT, file)} → package "${spec}"`);
        else if (!target.startsWith(`${IBDP_DIR}/`)) outside.push(`${relative(ROOT, file)} → ${relative(ROOT, target)}`);
      }
    }
    expect(outside).toEqual([]);
  });

  it('the 0520 scored pipeline never imports or names the IB module', () => {
    const offenders = SCORED_DIRS.flatMap((d) => sourceFiles(d, true)).filter((f) =>
      imports(f).some((spec) => /(^|\/)ibdp(\/|$)/.test(spec)),
    );
    expect(offenders.map((f) => relative(ROOT, f))).toEqual([]);
  });
});
