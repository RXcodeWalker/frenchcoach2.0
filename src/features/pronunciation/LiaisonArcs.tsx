import type { ReactNode } from 'react';
import type { LiaisonSpan } from '../../domain/pronunciation/lab/liaison';
import { LIAISON_LEGEND, liaisonArcLabel } from './labCopy';

/**
 * Liaison arcs: the compulsory and forbidden liaisons of a sentence drawn
 * between the two words, tap to hear the pair. Rules and sources live in
 * `domain/pronunciation/lab/liaisonRules.ts`; this file only draws them.
 *
 *  - Shape carries the meaning, colour only helps: a solid arc is a link, a
 *    dashed arc with a slash is "don't link".
 *  - The arc is a real button (28 px, ≥ the 24 px WCAG 2.2 minimum) with a name
 *    that says what it is in words. It sits in the gap between two words, so it
 *    never covers the word buttons.
 *  - Plays through the caller's `onPlay` (the Lab's `playNative`): a recording
 *    when there is one, else the browser's French voice. No new request.
 */

interface ArcProps {
  span: LiaisonSpan;
  /** The two words as written in the sentence (accents and case kept). */
  words: readonly [string, string];
  onPlay: (span: LiaisonSpan) => void;
}

/** The arc button. Place it inside a `relative` box that sits in the gap between the words. */
export function LiaisonArcButton({ span, words, onPlay }: ArcProps) {
  const forbidden = span.kind === 'forbidden';
  return (
    <button
      type="button"
      onClick={() => onPlay(span)}
      aria-label={liaisonArcLabel(span.kind, words[0], words[1], span.consonant)}
      data-liaison={span.kind}
      className={`absolute left-1/2 top-full z-10 flex h-7 w-7 -translate-x-1/2 items-start justify-center rounded-[6px] pt-0.5 transition-colors duration-state ease-smooth hover:bg-track focus-visible:outline focus-visible:outline-2 focus-visible:outline-action ${
        forbidden ? 'text-ink-muted' : 'text-action-text'
      }`}
    >
      <svg width="22" height="12" viewBox="0 0 22 12" fill="none" aria-hidden="true" className="overflow-visible">
        <path d="M1 1 Q11 11 21 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray={forbidden ? "2 3" : undefined} />
        {forbidden && <path d="M8.5 13 L13.5 -1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
      </svg>
    </button>
  );
}

/** One line under a sentence that explains the two arcs; shows only the kinds the sentence has. */
export function LiaisonLegend({ spans }: { spans: readonly LiaisonSpan[] }) {
  const hasLink = spans.some((s) => s.kind === 'compulsory');
  const hasNoLink = spans.some((s) => s.kind === 'forbidden');
  if (!hasLink && !hasNoLink) return null;
  const sample = (forbidden: boolean): ReactNode => (
    <svg width="22" height="12" viewBox="0 0 22 12" fill="none" aria-hidden="true" className={forbidden ? 'text-ink-muted' : 'text-action-text'}>
      <path d="M1 1 Q11 11 21 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray={forbidden ? "2 3" : undefined} />
      {forbidden && <path d="M8.5 13 L13.5 -1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
    </svg>
  );
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-ink-muted" aria-label="What the arcs mean">
      {hasLink && <li className="flex items-center gap-1.5">{sample(false)}{LIAISON_LEGEND.link}</li>}
      {hasNoLink && <li className="flex items-center gap-1.5">{sample(true)}{LIAISON_LEGEND.noLink}</li>}
      <li>{LIAISON_LEGEND.hint}</li>
    </ul>
  );
}
