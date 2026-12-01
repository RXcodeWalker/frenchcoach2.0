import type { MelodyPoint, MelodyView } from '../../../domain/pronunciation/melody/types';
import { VOICE_DSP_CONFIG } from '../../../domain/pronunciation/dsp/config';
import { LEGEND_NATIVE, LEGEND_YOU, chartLabel } from './melodyCopy';

/**
 * Melody Mirror's chart (ADR 0018): the native line (muted, thicker) and the
 * learner's (action colour) on the native reading's clock, each around its
 * own usual pitch (the dashed middle line). No axis numbers, no colour-coded
 * segments, nothing that reads as a mark. Colours come from role tokens via
 * `currentColor`; strokes keep their width when the SVG stretches.
 */

const W = 100;
const H = 60;
const PAD = 4;
const RANGE = VOICE_DSP_CONFIG.melody.rangeSemitones;

const toY = (st: number) => H / 2 - (st / RANGE) * (H / 2 - PAD);

function pathOf(line: MelodyPoint[]): string {
  return line.map((p, i) => `${i === 0 ? 'M' : 'L'}${(p.x * W).toFixed(2)},${toY(p.y).toFixed(2)}`).join(' ');
}

function Swatch({ className, thick }: { className: string; thick?: boolean }) {
  return (
    <svg width="20" height="8" viewBox="0 0 20 8" aria-hidden="true" className={className}>
      <line x1="1" y1="4" x2="19" y2="4" stroke="currentColor" strokeWidth={thick ? 4 : 2.5} strokeLinecap="round" />
    </svg>
  );
}

export function MelodyChart({ view, sentence }: { view: MelodyView; sentence: string }) {
  const hasLearner = view.learner.length > 0;
  return (
    <figure className="flex flex-col gap-3" data-testid="melody-chart">
      <div className="rounded-card border border-hairline bg-surface-recessed p-3">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={chartLabel(hasLearner)} className="block h-44 w-full">
          <line x1="0" y1={H / 2} x2={W} y2={H / 2} className="text-hairline-strong" stroke="currentColor" strokeWidth={1} strokeDasharray="2 2" vectorEffect="non-scaling-stroke" />
          <g className="text-ink-subtle" data-testid="melody-native">
            {view.native.map((line, i) => (
              <path key={i} d={pathOf(line)} fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          <g className="text-action-text" data-testid="melody-learner">
            {view.learner.map((line, i) => (
              <path key={i} d={pathOf(line)} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        </svg>
      </div>
      <figcaption className="flex flex-col gap-2">
        <span className="flex flex-wrap items-center gap-4 text-caption text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Swatch className="text-ink-subtle" thick />
            {LEGEND_NATIVE}
          </span>
          {hasLearner && (
            <span className="inline-flex items-center gap-1.5">
              <Swatch className="text-action-text" />
              {LEGEND_YOU}
            </span>
          )}
        </span>
        <span lang="fr" className="text-body-l text-ink">{sentence}</span>
      </figcaption>
    </figure>
  );
}
