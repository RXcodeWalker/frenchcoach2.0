/**
 * Enumerates every verbatim guide quote in this module, for `npm run ibdp:verify-guide` (which
 * checks each against a local copy of the guide) and for the structure tests.
 *
 * The rule (see `sources.ts`): inside an object whose `source` is an `exact` guide citation, every
 * string is a quote from the cited page(s), except under the keys in `NOT_QUOTED` and keys that
 * start with `app`. A nested object with its own `source` takes over from its parent.
 */

import * as assessment from './assessment';
import * as concepts from './concepts';
import * as course from './course';
import * as criteria from './criteria';
import * as glossary from './glossary';
import * as oralConduct from './oralConduct';
import type { GuideSource } from './sources';
import * as textTypes from './textTypes';
import * as themes from './themes';

export interface ExactQuote {
  /** Where the quote lives, e.g. `criteria.PAPER1_CRITERIA.SL[0].bands[1].descriptor[2]`. */
  path: string;
  text: string;
  page: number;
  pageEnd: number;
}

const NOT_QUOTED = new Set(['id', 'level', 'source', 'french']);

const DATA_MODULES: Record<string, Record<string, unknown>> = {
  assessment,
  concepts,
  course,
  criteria,
  glossary,
  oralConduct,
  textTypes,
  themes,
};

function isGuideSource(value: unknown): value is GuideSource {
  return typeof value === 'object' && value !== null && (value as { kind?: unknown }).kind === 'guide';
}

function walk(value: unknown, path: string, citation: GuideSource | null, out: ExactQuote[]): void {
  if (typeof value === 'string') {
    if (citation) out.push({ path, text: value, page: citation.page, pageEnd: citation.pageEnd ?? citation.page });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => walk(item, `${path}[${index}]`, citation, out));
    return;
  }
  if (typeof value !== 'object' || value === null) return;

  let current = citation;
  if ('source' in value) {
    const source = (value as { source: unknown }).source;
    current = isGuideSource(source) && source.classification === 'exact' ? source : null;
  }
  for (const [key, child] of Object.entries(value)) {
    if (NOT_QUOTED.has(key) || key.startsWith('app')) continue;
    walk(child, `${path}.${key}`, current, out);
  }
}

export function collectExactQuotes(): ExactQuote[] {
  const out: ExactQuote[] = [];
  for (const [moduleName, exports] of Object.entries(DATA_MODULES)) {
    for (const [exportName, value] of Object.entries(exports)) {
      if (typeof value === 'function') continue;
      walk(value, `${moduleName}.${exportName}`, null, out);
    }
  }
  return out;
}
