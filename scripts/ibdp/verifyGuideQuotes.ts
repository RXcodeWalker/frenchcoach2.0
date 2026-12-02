/**
 * Checks every verbatim quote in src/domain/ibdp/ against a LOCAL copy of the IB Language B guide
 * (first assessment 2020), on the printed page(s) each quote cites. ADR 0019 rule 3.
 *
 *   npm run ibdp:verify-guide -- /path/outside/the/repo/language-b-guide.pdf \
 *     [--doc lang-b-updates=/path/updates.pdf --doc lang-b-overview-fr=/path/overview.pdf ...]
 *
 * Quotes from another IB document (`doc(...)` citations, PDF pages) are checked when its PDF is
 * passed with --doc; otherwise they are listed as unchecked.
 *
 * Needs `pdftotext` (poppler-utils). Reads the PDF, writes nothing. The guide is IB copyright and
 * must never be committed to either repository — keep it outside both.
 *
 * A quote passes if, after normalising whitespace, quote marks, dashes and line-break hyphens, it
 * appears in the cited pages' text in either pdftotext layout or raw mode (tables read in one mode
 * or the other).
 */

import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { collectExactQuotes } from '../../src/domain/ibdp/exactQuotes';

/** PDF page index (1-based) → page text, for a document without printed page numbers. */
function pagesByPdfIndex(pdf: string, mode: '-layout' | '-raw'): Map<number, string> {
  const text = execFileSync('pdftotext', [mode, pdf, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return new Map(text.split('\f').map((page, i) => [i + 1, page] as [number, string]));
}

const REPO = resolve(import.meta.dirname, '../..');

function normalise(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/[‘’`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/•|––/g, ' ')
    .replace(/([-/])\s+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Running footer, e.g. "Language B guide   19" or "20   Language B guide". */
const FOOTER = /^\s*(?:Language B guide\s+\d+|\d+\s+Language B guide)\s*$/gm;

/** Printed page number → page text (footer removed, not yet normalised), for one pdftotext mode. */
function pagesByPrintedNumber(pdf: string, mode: '-layout' | '-raw'): Map<number, string> {
  const text = execFileSync('pdftotext', [mode, pdf, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const pages = new Map<number, string>();
  for (const page of text.split('\f')) {
    const trimmed = page.trimEnd();
    // Layout mode prints the running footer last ("Language B guide  19" / "20  Language B guide");
    // raw mode prints it first, as a header.
    const match =
      /Language B guide\s+(\d+)\s*$/.exec(trimmed) ??
      /^\s*(\d+)\s+Language B guide\s*$/m.exec(trimmed) ??
      /Language B guide\s+(\d+)\b/.exec(trimmed) ??
      /\b(\d+)\s+Language B guide\b/.exec(trimmed);
    if (match) pages.set(Number(match[1]), trimmed.replace(FOOTER, '').replace(/Language B guide\s+\d+\b|\b\d+\s+Language B guide\b/, ''));
  }
  return pages;
}

/** The cited pages joined; a continuation page loses its first line (the running section title). */
function citedText(pages: Map<number, string>, from: number, to: number): string {
  const parts: string[] = [];
  for (let p = from; p <= to; p += 1) {
    const page = (pages.get(p) ?? '').replace(/^\s*\n/gm, '');
    parts.push(p === from ? page : page.replace(/^[^\n]*\n/, ''));
  }
  return normalise(parts.join('\n'));
}

function main(): void {
  const args = process.argv.slice(2);
  const pdf = args[0];
  const docPaths = new Map<string, string>();
  for (let i = 1; i < args.length; i += 1) {
    if (args[i] === '--doc' && args[i + 1]?.includes('=')) {
      const [id, path] = args[i + 1].split(/=(.*)/s);
      docPaths.set(id, path);
      i += 1;
    }
  }
  if (!pdf || !existsSync(pdf)) {
    console.error('Usage: npm run ibdp:verify-guide -- <path-to-language-b-guide.pdf>');
    process.exit(2);
  }
  if ([pdf, ...docPaths.values()].some((p) => resolve(p).startsWith(REPO))) {
    console.error('Keep the guide outside the repository (IB copyright; ADR 0019).');
    process.exit(2);
  }

  const modesByDocument = new Map<string, Map<number, string>[]>([
    ['guide', [pagesByPrintedNumber(pdf, '-layout'), pagesByPrintedNumber(pdf, '-raw')]],
  ]);
  for (const [id, path] of docPaths) modesByDocument.set(id, [pagesByPdfIndex(path, '-layout'), pagesByPdfIndex(path, '-raw')]);
  const quotes = collectExactQuotes();
  const missing: string[] = [];
  const unchecked = new Map<string, number>();

  for (const quote of quotes) {
    const modes = modesByDocument.get(quote.document);
    if (!modes) {
      unchecked.set(quote.document, (unchecked.get(quote.document) ?? 0) + 1);
      continue;
    }
    const needle = normalise(quote.text);
    const found = modes.some((pages) => citedText(pages, quote.page, quote.pageEnd).includes(needle));
    if (!found) missing.push(`${quote.document} p.${quote.page}${quote.pageEnd !== quote.page ? `–${quote.pageEnd}` : ''}  ${quote.path}\n    "${quote.text}"`);
  }

  const checked = quotes.length - [...unchecked.values()].reduce((a, b) => a + b, 0);
  console.log(`Guide pages read: ${modesByDocument.get('guide')![0].size}. Quotes checked: ${checked}. Not found: ${missing.length}.`);
  for (const [id, n] of unchecked) console.log(`Unchecked (no --doc ${id}=<pdf>): ${n} quote(s).`);
  if (missing.length > 0) {
    console.log(missing.join('\n'));
    process.exit(1);
  }
}

main();
