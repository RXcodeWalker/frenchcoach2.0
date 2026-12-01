import { useState } from 'react';
import { CheckCircle2, RotateCcw, Volume2, XCircle } from 'lucide-react';
import type { EarCheckItem } from '../../../data/reference/pronunciation/types';
import { TTS } from '../../../services/tts/ttsService';
import { Fr } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';

interface EarCheckProps {
  ipa: string;
  items: EarCheckItem[];
}

/**
 * Interactive "Can you hear the difference?" ear-check drill.
 * Renders cleanly in SSR with static markup; playback and scoring run on user click.
 */
export function EarCheck({ ipa, items }: EarCheckProps) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<'A' | 'B' | null>(null);
  const [score, setScore] = useState(0);
  const [hasListened, setHasListened] = useState(false);

  const item = items[index];
  if (!item) return null;

  const isCorrect = selected !== null && selected === item.correctOption;
  const isFinished = selected !== null && index === items.length - 1;

  function playPrompt(rate: number) {
    setHasListened(true);
    if (!TTS.isSupported()) return;
    TTS.speak(item.promptWord, { rate }).catch(() => {});
  }

  function choose(choice: 'A' | 'B') {
    if (selected !== null) return;
    setSelected(choice);
    if (choice === item.correctOption) {
      setScore((s) => s + 1);
    }
  }

  function nextQuestion() {
    if (index + 1 < items.length) {
      setIndex((i) => i + 1);
      setSelected(null);
      setHasListened(false);
    }
  }

  function resetQuiz() {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setHasListened(false);
  }

  return (
    <div
      className="rounded-2xl border mk-hairline p-6 md:p-7"
      style={{ background: 'var(--mk-card)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
            Interactive ear check · {ipa}
          </p>
          <p className="text-sm mt-0.5" style={MUTED}>
            Listen to the mystery word, then pick which sound you heard.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full mk-chip">
          Question {index + 1} of {items.length} · Score {score}/{items.length}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-5">
        <button
          type="button"
          onClick={() => playPrompt(0.88)}
          className="mk-cta mk-focus inline-flex items-center gap-2 rounded-full px-4 min-h-[42px] text-sm font-semibold"
        >
          <Volume2 size={16} aria-hidden="true" />
          <span>{hasListened ? 'Replay word' : 'Play mystery word'}</span>
        </button>
        <button
          type="button"
          onClick={() => playPrompt(0.62)}
          className="mk-cta-secondary mk-focus inline-flex items-center gap-1.5 rounded-full border mk-hairline-strong px-3.5 min-h-[42px] text-xs font-semibold"
          style={{ color: 'var(--mk-ink)' }}
        >
          <span>Slow (0.6×)</span>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {(['A', 'B'] as const).map((key) => {
          const opt = key === 'A' ? item.optionA : item.optionB;
          const isThisSelected = selected === key;
          const isThisCorrect = item.correctOption === key;

          let borderColor = 'var(--mk-hairline-strong)';
          let background = 'var(--mk-surface)';
          if (selected !== null) {
            if (isThisCorrect) {
              borderColor = 'var(--mk-good)';
              background = 'color-mix(in srgb, var(--mk-good) 12%, transparent)';
            } else if (isThisSelected) {
              borderColor = 'var(--mk-bad)';
              background = 'color-mix(in srgb, var(--mk-bad) 12%, transparent)';
            }
          }

          return (
            <button
              key={key}
              type="button"
              onClick={() => choose(key)}
              disabled={selected !== null}
              aria-pressed={isThisSelected}
              className="mk-focus text-left rounded-xl border p-4 transition-colors disabled:cursor-default"
              style={{ borderColor, background }}
            >
              <span className="block text-xs font-semibold uppercase tracking-wide mb-1" style={FAINT}>
                {opt.label}
              </span>
              <span className="block text-lg font-semibold">
                <Fr>{opt.word}</Fr>{' '}
                <span className="text-sm font-normal" style={MUTED}>
                  {opt.ipa}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div
          className="mt-4 rounded-xl border p-4 text-sm leading-relaxed"
          role="status"
          style={{
            borderColor: isCorrect ? 'var(--mk-good)' : 'var(--mk-bad)',
            background: isCorrect
              ? 'color-mix(in srgb, var(--mk-good) 10%, transparent)'
              : 'color-mix(in srgb, var(--mk-bad) 10%, transparent)',
          }}
        >
          <p className="font-semibold flex items-center gap-2 mb-1">
            {isCorrect ? (
              <>
                <CheckCircle2 size={16} style={{ color: 'var(--mk-good)' }} aria-hidden="true" />
                <span>
                  Spot on — the word was <Fr>{item.promptWord}</Fr> ({item.promptIpa}, “{item.promptGloss}”).
                </span>
              </>
            ) : (
              <>
                <XCircle size={16} style={{ color: 'var(--mk-bad)' }} aria-hidden="true" />
                <span>
                  Not quite — you heard <Fr>{item.promptWord}</Fr> ({item.promptIpa}, “{item.promptGloss}”).
                </span>
              </>
            )}
          </p>
          <p style={MUTED}>{item.explanation}</p>

          <div className="mt-3 flex flex-wrap gap-2">
            {!isFinished ? (
              <button
                type="button"
                onClick={nextQuestion}
                className="mk-cta mk-focus rounded-full px-4 py-1.5 text-xs font-semibold"
              >
                Next question
              </button>
            ) : (
              <button
                type="button"
                onClick={resetQuiz}
                className="mk-cta-secondary mk-focus inline-flex items-center gap-1.5 rounded-full border mk-hairline-strong px-3.5 py-1.5 text-xs font-semibold"
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Try ear check again</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
