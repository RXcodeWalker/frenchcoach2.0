/**
 * ADR 0019: the IB UI (src/features/ibdp, src/screens/ibdp) may import the IB foundation but nothing from the
 * 0520 scored pipeline — checked transitively through relative imports — and the IB foundation imports
 * nothing outside itself (also pinned in src/domain/ibdp/__tests__/isolation.test.ts).
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '../../../..');
const UI_DIRS = ['src/features/ibdp', 'src/screens/ibdp'].map((d) => join(ROOT, d));
const FORBIDDEN = ['src/domain/igcse', 'scripts/scoring', 'server', 'src/services/exam'].map((d) => join(ROOT, d));

function sourceFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === '__tests__' ? [] : sourceFiles(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const IMPORT = /(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;
const imports = (file: string): string[] => [...readFileSync(file, 'utf8').matchAll(IMPORT)].map((m) => m[1] ?? m[2]);

function resolveImport(from: string, spec: string): string | null {
  if (!spec.startsWith('.')) return null;
  const base = resolve(dirname(from), spec);
  for (const c of [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts'), join(base, 'index.tsx')]) {
    if (existsSync(c) && statSync(c).isFile()) return c;
  }
  return null;
}

const isForbidden = (p: string) => FORBIDDEN.some((d) => p === d || p.startsWith(`${d}/`));

const IB_OWN = [...UI_DIRS, join(ROOT, 'src/domain/ibdp')];
const isIbOwn = (p: string) => IB_OWN.some((d) => p.startsWith(`${d}/`));

/**
 * Every file reachable from `entry` through relative imports, with the importer that reached it. The walk
 * follows imports only through the IB's own folders: the shared app shell (AppContext, components) reaches
 * everything, so it is a boundary, not something the IB UI "imports the pipeline through".
 */
function reach(entry: string, seen = new Map<string, string>()): Map<string, string> {
  for (const spec of imports(entry)) {
    const target = resolveImport(entry, spec);
    if (!target || seen.has(target)) continue;
    seen.set(target, relative(ROOT, entry));
    if (isIbOwn(target)) reach(target, seen);
  }
  return seen;
}

describe('IB UI isolation (ADR 0019)', () => {
  const files = UI_DIRS.flatMap(sourceFiles);

  it('scans the IB UI', () => {
    expect(files.length).toBeGreaterThanOrEqual(4);
  });

  it('imports nothing from the 0520 scored pipeline, scoring scripts, the server or exam services — including through its own helpers', () => {
    const offenders: string[] = [];
    for (const file of files) {
      for (const [target, via] of reach(file)) {
        if (isForbidden(target)) offenders.push(`${relative(ROOT, file)} → ${relative(ROOT, target)} (via ${via})`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('names none of those folders in an import specifier', () => {
    const bad = files.filter((f) => imports(f).some((s) => /(domain\/igcse|scripts\/scoring|\/server\/|services\/exam\/)/.test(s)));
    expect(bad.map((f) => relative(ROOT, f))).toEqual([]);
  });
});
