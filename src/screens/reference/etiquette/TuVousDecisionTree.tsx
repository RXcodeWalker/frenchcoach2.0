import { useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import { TU_VOUS_START_ID, TU_VOUS_TREE, etiquettePath } from '../../../data/reference/etiquette';
import { Fr } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { speakFrench } from './speech';

export function TuVousDecisionTree() {
  const [history, setHistory] = useState<string[]>([TU_VOUS_START_ID]);
  const currentId = history[history.length - 1] ?? TU_VOUS_START_ID;
  const node = TU_VOUS_TREE[currentId] ?? TU_VOUS_TREE[TU_VOUS_START_ID];

  const choose = (nextId: string) => {
    setHistory((prev) => [...prev, nextId]);
  };

  const back = () => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  const reset = () => {
    setHistory([TU_VOUS_START_ID]);
  };

  return (
    <section
      aria-labelledby="tu-vous-tree-heading"
      className="mk-card rounded-2xl p-6 md:p-7 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
            Interactive decision tree
          </p>
          <h2 id="tu-vous-tree-heading" className="font-display text-2xl leading-snug mt-0.5">
            Should I use <Fr>tu</Fr> or <Fr>vous</Fr>?
          </h2>
        </div>
        {history.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={back}
              className="mk-cta-secondary mk-focus px-3 py-1.5 rounded-full border mk-hairline-strong text-xs font-semibold"
            >
              Back
            </button>
            <button
              type="button"
              onClick={reset}
              className="mk-cta-secondary mk-focus inline-flex items-center gap-1 px-3 py-1.5 rounded-full border mk-hairline-strong text-xs font-semibold"
            >
              <RotateCcw size={13} aria-hidden="true" />
              Start over
            </button>
          </div>
        )}
      </div>

      {node.kind === 'question' ? (
        <div className="space-y-4">
          <div>
            <p className="font-semibold text-base md:text-lg">{node.prompt}</p>
            {node.subtext && (
              <p className="text-sm mt-1" style={MUTED}>
                {node.subtext}
              </p>
            )}
          </div>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {node.options.map((opt) => (
              <li key={opt.nextId}>
                <button
                  type="button"
                  onClick={() => choose(opt.nextId)}
                  className="mk-focus w-full text-left rounded-xl border mk-hairline-strong px-4 py-3 text-sm font-medium transition-colors hover:border-[var(--mk-accent)]"
                  style={{ background: 'var(--mk-surface)' }}
                >
                  {opt.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div
          className="rounded-xl border p-5 space-y-3"
          style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide"
              style={{ background: 'var(--mk-accent-strong)', color: 'var(--mk-accent-ink)' }}
            >
              Use <Fr>{node.pronoun}</Fr>
            </span>
            <a href={etiquettePath('tu-vs-vous')} className="mk-link mk-focus text-xs font-semibold underline">
              Read full tu vs. vous guide
            </a>
          </div>
          <h3 className="font-display text-xl">{node.headline}</h3>
          <p className="text-sm md:text-base leading-relaxed" style={MUTED}>
            {node.explanation}
          </p>
          <div
            className="rounded-lg border mk-hairline p-3.5 flex items-center justify-between gap-3"
            style={{ background: 'var(--mk-card)' }}
          >
            <div>
              <p className="font-semibold text-sm md:text-base">
                <Fr>« {node.exampleFr} »</Fr>
              </p>
              <p className="text-xs md:text-sm mt-0.5" style={MUTED}>
                {node.exampleEn}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void speakFrench(node.exampleFr)}
              aria-label={`Listen to ${node.exampleFr}`}
              className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border mk-hairline-strong"
              style={{ background: 'var(--mk-surface)' }}
            >
              <Volume2 size={15} aria-hidden="true" />
            </button>
          </div>
          {node.caveat && (
            <p className="text-xs leading-relaxed" style={FAINT}>
              {node.caveat}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
