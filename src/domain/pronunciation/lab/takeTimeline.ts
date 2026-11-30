/**
 * Pronunciation Lab — "you then, you now" (plan `docs/plans/then-and-now-takes.md`).
 * The pure half: which of a learner's own earlier recordings of one sentence are
 * kept, which pair is shown, and the honest-eviction marker. No storage, no
 * React, no clock (the caller passes `today`), no audio.
 *
 * What is kept per take is metadata only — the sentence, the local day, a size.
 * Never a count, a colour or a verdict: nothing here can say a take was better
 * or worse than another (ADR 0010, ADR 0005). The recordings themselves live in
 * `services/takeTimeline/takeStore.ts` (IndexedDB), on this device and account
 * only, never synced, never in a request body or an analytics property
 * (`takeTimelinePrivacy.test.ts`).
 *
 * Rules (owner decisions 2026-11-29, all defaults of the plan):
 *  - one take per sentence per local day — the latest wins;
 *  - at most `perSentence` per sentence: the FIRST EVER take is pinned and never
 *    dropped (it is the point), the latest is always kept, and the others are
 *    thinned to stay spread over time;
 *  - at most `sentences` sentences and `totalBytes` per account; over a cap the
 *    oldest unpinned take goes first, then the least recently practised sentence;
 *  - no expiry in time.
 */

export const TIMELINE_LIMITS = {
  perSentence: 6,
  sentences: 12,
  /** All of one account's audio together. */
  totalBytes: 12 * 1024 * 1024,
  /** One clip: a sentence is seconds long, so anything bigger is not one. */
  clipBytes: 1024 * 1024,
  /** A sentence whose latest take is this old is due another go ("say it again"). */
  revisitAfterDays: 14,
} as const;

export interface TakeMeta {
  id: string;
  /** `sentenceKey(text)`. */
  sentenceKey: string;
  /** The sentence as practised (shown to the learner, never sent anywhere). */
  text: string;
  /** Local calendar day `YYYY-MM-DD` (`localDay`). */
  day: string;
  bytes: number;
  mime: string;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 86_400_000;

/** Whole days from `a` to `b` (`YYYY-MM-DD`, calendar days — no time zone arithmetic). */
export function dayDiff(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / MS_PER_DAY);
}

/**
 * The sentence's identity: the same sentence however it was punctuated or
 * capitalised. NFC, apostrophes straightened, lower case, whitespace collapsed,
 * end punctuation dropped. Different words are a different sentence.
 */
export function sentenceKey(text: string): string {
  return text
    .normalize('NFC')
    .replace(/[‘’´`]/g, "'")
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[\s.!?…]+$/u, '');
}

export function isTakeMeta(value: unknown): value is TakeMeta {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.sentenceKey === 'string' &&
    v.sentenceKey.length > 0 &&
    typeof v.text === 'string' &&
    typeof v.day === 'string' &&
    DAY.test(v.day) &&
    typeof v.bytes === 'number' &&
    Number.isFinite(v.bytes) &&
    v.bytes > 0 &&
    typeof v.mime === 'string'
  );
}

export interface SentenceTimeline {
  sentenceKey: string;
  text: string;
  /** Oldest first, one per day. */
  takes: TakeMeta[];
}

/** Takes grouped by sentence, each oldest first; the most recently practised sentence first. */
export function groupBySentence(takes: readonly TakeMeta[]): SentenceTimeline[] {
  const groups = new Map<string, TakeMeta[]>();
  for (const t of takes) groups.set(t.sentenceKey, [...(groups.get(t.sentenceKey) ?? []), t]);
  return [...groups.entries()]
    .map(([key, list]) => {
      const sorted = [...list].sort(byDay);
      return { sentenceKey: key, text: sorted[sorted.length - 1].text, takes: sorted };
    })
    .sort((a, b) => lastDay(b).localeCompare(lastDay(a)) || a.sentenceKey.localeCompare(b.sentenceKey));
}

function byDay(a: TakeMeta, b: TakeMeta): number {
  return a.day.localeCompare(b.day) || a.id.localeCompare(b.id);
}

function lastDay(timeline: SentenceTimeline): string {
  return timeline.takes[timeline.takes.length - 1].day;
}

/** The pair to hear side by side: the first ever take and the latest, on different days — or null. */
export function pickPair(timeline: SentenceTimeline): { first: TakeMeta; latest: TakeMeta } | null {
  const first = timeline.takes[0];
  const latest = timeline.takes[timeline.takes.length - 1];
  if (!first || !latest || first.day === latest.day) return null;
  return { first, latest };
}

/** Sentences with two takes on different days: what the "then and now" card counts. */
export function pairedCount(takes: readonly TakeMeta[]): number {
  return groupBySentence(takes).filter((g) => pickPair(g) !== null).length;
}

/** Days since the sentence was last said, and whether it is due another go (the "say it again" nudge). */
export function revisitState(timeline: SentenceTimeline, today: string): { daysSince: number; due: boolean } {
  const daysSince = Math.max(0, dayDiff(lastDay(timeline), today));
  return { daysSince, due: daysSince >= TIMELINE_LIMITS.revisitAfterDays };
}

/**
 * Drops takes of ONE sentence (oldest first, one per day) down to `limit`:
 * never the first, never the latest; each step removes the take whose
 * neighbours are closest together in time (it costs the least spread).
 */
function thin(sorted: TakeMeta[], limit: number): { keep: TakeMeta[]; drop: TakeMeta[] } {
  const keep = [...sorted];
  const drop: TakeMeta[] = [];
  while (keep.length > limit && keep.length > 2) {
    let best = 1;
    let bestSpan = Infinity;
    for (let i = 1; i < keep.length - 1; i += 1) {
      const span = dayDiff(keep[i - 1].day, keep[i + 1].day);
      if (span < bestSpan) {
        bestSpan = span;
        best = i;
      }
    }
    drop.push(...keep.splice(best, 1));
  }
  return { keep, drop };
}

/**
 * What to keep when `incoming` is added to `existing` (one account's takes).
 * `drop` lists every take to delete — an older take of the same sentence and
 * day, thinned or over-cap takes, and `incoming` itself when it cannot fit.
 */
export function planKeep(existing: readonly TakeMeta[], incoming: TakeMeta): { keep: TakeMeta[]; drop: TakeMeta[] } {
  const drop: TakeMeta[] = [];

  // 1. One per sentence per day: the later take replaces the earlier.
  let all = existing.filter((t) => {
    const sameDay = t.sentenceKey === incoming.sentenceKey && t.day === incoming.day;
    if (sameDay) drop.push(t);
    return !sameDay;
  });
  all = [...all, incoming];

  // 2. Per sentence: first + latest + spread.
  const kept: TakeMeta[] = [];
  for (const group of groupBySentence(all)) {
    const result = thin(group.takes, TIMELINE_LIMITS.perSentence);
    kept.push(...result.keep);
    drop.push(...result.drop);
  }
  all = kept;

  // 3. Sentence cap: the least recently practised sentence goes whole (never the one just said).
  let groups = groupBySentence(all);
  while (groups.length > TIMELINE_LIMITS.sentences) {
    const victim = [...groups].reverse().find((g) => g.sentenceKey !== incoming.sentenceKey);
    if (!victim) break;
    drop.push(...victim.takes);
    all = all.filter((t) => t.sentenceKey !== victim.sentenceKey);
    groups = groupBySentence(all);
  }

  // 4. Byte cap: oldest unpinned take first (not a sentence's first, not `incoming`), then whole sentences, then `incoming`.
  const total = () => all.reduce((sum, t) => sum + t.bytes, 0);
  const pinned = () => new Set(groupBySentence(all).map((g) => g.takes[0].id));
  while (total() > TIMELINE_LIMITS.totalBytes) {
    const pins = pinned();
    const victim = [...all].sort(byDay).find((t) => !pins.has(t.id) && t.id !== incoming.id);
    if (victim) {
      drop.push(victim);
      all = all.filter((t) => t.id !== victim.id);
      continue;
    }
    const sentence = [...groupBySentence(all)].reverse().find((g) => g.sentenceKey !== incoming.sentenceKey);
    if (sentence) {
      drop.push(...sentence.takes);
      all = all.filter((t) => t.sentenceKey !== sentence.sentenceKey);
      continue;
    }
    drop.push(incoming);
    all = all.filter((t) => t.id !== incoming.id);
    break;
  }

  return { keep: all, drop };
}

// ── The eviction marker ────────────────────────────────────────────────────────
// A browser may clear IndexedDB without telling the app. A tiny account-scoped
// note — "this many takes have been kept since this day" — lets the screen say
// so honestly instead of showing an empty page as if nothing had happened.

export const TIMELINE_MARKER_VERSION = 1;

export interface TimelineMarker {
  version: typeof TIMELINE_MARKER_VERSION;
  /** Takes this device last held for the account. */
  count: number;
  /** The day the first of them was kept. */
  keptSince: string;
}

export function parseMarker(raw: unknown): TimelineMarker | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (r.version !== TIMELINE_MARKER_VERSION) return null;
  if (typeof r.count !== 'number' || !Number.isInteger(r.count) || r.count < 0) return null;
  if (typeof r.keptSince !== 'string' || !DAY.test(r.keptSince)) return null;
  return { version: TIMELINE_MARKER_VERSION, count: r.count, keptSince: r.keptSince };
}

/** The marker after a change: null once nothing is kept (a deliberate delete-all is not an eviction). */
export function nextMarker(previous: TimelineMarker | null, kept: readonly TakeMeta[], today: string): TimelineMarker | null {
  if (kept.length === 0) return null;
  return { version: TIMELINE_MARKER_VERSION, count: kept.length, keptSince: previous?.keptSince ?? today };
}

/** True when the marker says takes were kept but none are there now. */
export function evictionSuspected(marker: TimelineMarker | null, stored: readonly TakeMeta[]): boolean {
  return marker !== null && marker.count > 0 && stored.length === 0;
}

/**
 * The sentence "Today's 5 minutes" offers to say again: among the sentences whose
 * latest kept take is at least `revisitAfterDays` old, the one gone longest. Null
 * when none is due (or nothing is kept — a guest).
 */
export function pickRevisit(takes: readonly TakeMeta[], today: string): { text: string; daysSince: number } | null {
  let best: { text: string; daysSince: number } | null = null;
  for (const line of groupBySentence(takes)) {
    const { daysSince, due } = revisitState(line, today);
    if (due && (!best || daysSince > best.daysSince)) best = { text: line.text, daysSince };
  }
  return best;
}
