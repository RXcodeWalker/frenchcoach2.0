/** The HL oral's extract library (ibdp §7, §11): types, limits, parsing and edits. Held by the per-account `extractStore` (not AppState; kept out of startup); screen-only helpers are in `extractsView.ts`. */
/** Same rule as `data/ibdp/demoExtracts`'s `wordCount` (pinned by a test; not imported, to keep the demo texts out of startup). */
export const wordCount = (text: string): number => text.split(/\s+/u).filter((t) => /\p{L}/u.test(t)).length;

export interface IbdpWork { id: string; title: string; author: string }
export interface IbdpExtract { id: string; workId: string; label: string; text: string }
export interface IbdpExtractLibrary { works: IbdpWork[]; extracts: IbdpExtract[] }

export const MAX_WORKS = 2;
export const MAX_EXTRACTS_PER_WORK = 6;
export const MIN_WORDS = 150;
export const MAX_WORDS = 450;
export const ADVISED_WORDS = 300;
export const MAX_TEXT_CHARS = 3000;
export const MAX_TITLE_CHARS = 120;
export const MAX_AUTHOR_CHARS = 80;
export const MAX_LABEL_CHARS = 60;

const rec = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, min: number, max: number): v is string => typeof v === 'string' && v === v.trim() && v.length >= min && v.length <= max;

export const cleanExtractText = (text: string): string => text.replace(/\r\n?/g, '\n').trim();
export const extractTextOk = (text: string): boolean => {
  const n = wordCount(text);
  return text === cleanExtractText(text) && n >= MIN_WORDS && n <= MAX_WORDS && text.length <= MAX_TEXT_CHARS;
};

const parseWork = (r: unknown): IbdpWork | null =>
  rec(r) && str(r.id, 1, 64) && str(r.title, 1, MAX_TITLE_CHARS) && str(r.author, 1, MAX_AUTHOR_CHARS) ? { id: r.id, title: r.title, author: r.author } : null;
const parseExtract = (r: unknown): IbdpExtract | null =>
  rec(r) && str(r.id, 1, 64) && str(r.workId, 1, 64) && str(r.label, 0, MAX_LABEL_CHARS) && typeof r.text === 'string' && extractTextOk(r.text)
    ? { id: r.id, workId: r.workId, label: r.label, text: r.text } : null;

/**
 * `strict`: the whole library or `null` (used by the edit helpers, so an invalid edit is refused).
 * Lenient (loading, `parseExtractLibrary`): drops only the invalid works and extracts (a bad record, an extract whose work is
 * gone, a duplicate, one past a limit) and keeps the rest; a wrong shape altogether is `null`.
 */
function build(raw: unknown, strict: boolean): IbdpExtractLibrary | null {
  if (!rec(raw) || !Array.isArray(raw.works) || !Array.isArray(raw.extracts)) return null;
  if (strict && raw.works.length > MAX_WORKS) return null;
  const works: IbdpWork[] = [];
  for (const w of raw.works) {
    const work = parseWork(w);
    if (!work || works.some((x) => x.id === work.id) || works.length >= MAX_WORKS) { if (strict) return null; continue; }
    works.push(work);
  }
  const extracts: IbdpExtract[] = [];
  for (const e of raw.extracts) {
    const x = parseExtract(e);
    const bad = !x || !works.some((w) => w.id === x.workId) || extracts.some((o) => o.id === x.id)
      || extracts.filter((o) => o.workId === x.workId).length >= MAX_EXTRACTS_PER_WORK;
    if (bad) { if (strict) return null; continue; }
    extracts.push(x);
  }
  return { works, extracts };
}
export const parseExtractLibrary = (raw: unknown): IbdpExtractLibrary | null => build(raw, false);
const strictLibrary = (raw: unknown): IbdpExtractLibrary | null => build(raw, true);

const tidyW = (w: IbdpWork): IbdpWork => ({ id: w.id, title: w.title.trim(), author: w.author.trim() });
const tidyE = (e: IbdpExtract): IbdpExtract => ({ id: e.id, workId: e.workId, label: e.label.trim(), text: cleanExtractText(e.text) });
const EMPTY: IbdpExtractLibrary = { works: [], extracts: [] };

/** Edits return the new library, or `null` when invalid. */
export const addWork = (l: IbdpExtractLibrary | null, w: IbdpWork) => strictLibrary({ works: [...(l ?? EMPTY).works, tidyW(w)], extracts: (l ?? EMPTY).extracts });
export const updateWork = (l: IbdpExtractLibrary | null, w: IbdpWork) =>
  l?.works.some((x) => x.id === w.id) ? strictLibrary({ works: l.works.map((x) => (x.id === w.id ? tidyW(w) : x)), extracts: l.extracts }) : null;
export const removeWork = (l: IbdpExtractLibrary | null, id: string): IbdpExtractLibrary | null =>
  l?.works.some((w) => w.id === id) ? { works: l.works.filter((w) => w.id !== id), extracts: l.extracts.filter((e) => e.workId !== id) } : null;
export const addExtract = (l: IbdpExtractLibrary | null, e: IbdpExtract) => (l ? strictLibrary({ works: l.works, extracts: [...l.extracts, tidyE(e)] }) : null);
export const updateExtract = (l: IbdpExtractLibrary | null, e: IbdpExtract) =>
  l?.extracts.some((x) => x.id === e.id) ? strictLibrary({ works: l.works, extracts: l.extracts.map((x) => (x.id === e.id ? tidyE(e) : x)) }) : null;
export const removeExtract = (l: IbdpExtractLibrary | null, id: string): IbdpExtractLibrary | null =>
  l?.extracts.some((e) => e.id === id) ? { works: l.works, extracts: l.extracts.filter((e) => e.id !== id) } : null;
