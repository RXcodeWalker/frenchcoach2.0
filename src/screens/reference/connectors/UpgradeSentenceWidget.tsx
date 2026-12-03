import { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import type { UpgradeSentencePair } from '../../../data/reference/connectors';
import { Fr } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { AudioSpeakButton } from '../grammar/AudioSpeakButton';

interface UpgradeSentenceWidgetProps {
  upgrades: readonly UpgradeSentencePair[];
  categoryTitle: string;
}

type ViewMode = 'compare' | 'basic' | 'upgraded';

/**
 * Interactive before/after sentence comparison widget.
 * Lets learners compare basic A1/A2 French against upgraded B1/B2 French with audio for both.
 */
export function UpgradeSentenceWidget({ upgrades, categoryTitle }: UpgradeSentenceWidgetProps) {
  const [index, setIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('compare');

  if (upgrades.length === 0) return null;

  const current = upgrades[index] ?? upgrades[0];

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + upgrades.length) % upgrades.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % upgrades.length);
  };

  return (
    <div className="mk-card rounded-2xl p-5 md:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--mk-accent)' }} aria-hidden="true" />
          <h3 className="text-base font-semibold">
            Before &amp; after: {categoryTitle} ({index + 1} of {upgrades.length})
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sentence comparison view">
          {(
            [
              { id: 'compare', label: 'Compare both' },
              { id: 'basic', label: 'Basic A1–A2' },
              { id: 'upgraded', label: 'Upgraded B1–B2' },
            ] as const
          ).map((mode) => {
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                aria-pressed={active}
                className="mk-focus rounded-full px-3 py-1 text-xs font-semibold border transition-colors"
                style={{
                  background: active ? 'var(--mk-accent-strong)' : 'var(--mk-surface)',
                  color: active ? 'var(--mk-accent-ink)' : 'var(--mk-ink-muted)',
                  borderColor: active ? 'var(--mk-accent-strong)' : 'var(--mk-hairline-strong)',
                }}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={`grid gap-4 ${viewMode === 'compare' ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
        {viewMode !== 'upgraded' && (
          <div
            className="rounded-xl border mk-hairline p-4 space-y-3"
            style={{ background: 'var(--mk-surface)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold border mk-hairline-strong"
                style={{ color: 'var(--mk-ink-muted)', background: 'var(--mk-card)' }}
              >
                Basic (A1–A2)
              </span>
              <AudioSpeakButton text={current.basicFr} label="Listen" compact />
            </div>
            <p className="text-base leading-relaxed" style={MUTED}>
              <Fr>{current.basicFr}</Fr>
            </p>
          </div>
        )}

        {viewMode !== 'basic' && (
          <div
            className="rounded-xl border p-4 space-y-3"
            style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{ background: 'var(--mk-accent-strong)', color: 'var(--mk-accent-ink)' }}
              >
                Upgraded (B1–B2)
              </span>
              <AudioSpeakButton text={current.upgradedFr} label="Listen" compact />
            </div>
            <p className="text-base font-medium leading-relaxed" style={{ color: 'var(--mk-ink)' }}>
              <Fr>{current.upgradedFr}</Fr>
            </p>
            <p className="text-sm leading-relaxed" style={MUTED}>
              {current.upgradedEn}
            </p>
          </div>
        )}
      </div>

      <div
        className="rounded-xl border mk-hairline p-4 flex flex-wrap items-start justify-between gap-3"
        style={{ background: 'var(--mk-surface)' }}
      >
        <div className="space-y-1 flex-1 min-w-[220px]">
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
            Connector used: <Fr>{current.connectorUsed}</Fr>
          </p>
          <p className="text-sm leading-relaxed" style={MUTED}>
            {current.whyItWorks}
          </p>
        </div>

        {viewMode === 'basic' && (
          <button
            type="button"
            onClick={() => setViewMode('upgraded')}
            className="mk-focus inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors shrink-0"
            style={{
              background: 'var(--mk-accent-strong)',
              color: 'var(--mk-accent-ink)',
              borderColor: 'var(--mk-accent-strong)',
            }}
          >
            <span>See B1–B2 upgrade</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {upgrades.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t mk-hairline">
          <div className="flex items-center gap-1.5" role="group" aria-label="Select sentence example">
            {upgrades.map((pair, i) => {
              const active = i === index;
              return (
                <button
                  key={pair.connectorUsed + i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Example ${i + 1}: ${pair.connectorUsed}`}
                  aria-current={active ? 'step' : undefined}
                  className="mk-focus w-7 h-7 rounded-full text-xs font-semibold border transition-colors"
                  style={{
                    background: active ? 'var(--mk-accent-strong)' : 'var(--mk-surface)',
                    color: active ? 'var(--mk-accent-ink)' : 'var(--mk-ink-muted)',
                    borderColor: active ? 'var(--mk-accent-strong)' : 'var(--mk-hairline-strong)',
                  }}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous sentence pair"
              className="mk-focus inline-flex items-center gap-1 rounded-full border mk-hairline-strong px-3 py-1.5 text-xs font-medium"
              style={{ background: 'var(--mk-surface)', color: 'var(--mk-ink)' }}
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next sentence pair"
              className="mk-focus inline-flex items-center gap-1 rounded-full border mk-hairline-strong px-3 py-1.5 text-xs font-medium"
              style={{ background: 'var(--mk-surface)', color: 'var(--mk-ink)' }}
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <p className="text-xs" style={FAINT}>
        Tip: Listen to both versions and notice how one connector turns two short clauses into natural B1/B2 French.
      </p>
    </div>
  );
}
