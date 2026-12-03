import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { PrepositionDrillItem } from '../../../data/reference/prepositions/types';
import { Fr } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { AudioSpeakButton } from '../grammar/AudioSpeakButton';

interface Props {
  items: readonly PrepositionDrillItem[];
}

function isZeroPrepOption(option: string): boolean {
  return option.startsWith('∅');
}

function formatGapDisplay(selected: string | undefined): string {
  if (!selected) return '______';
  if (isZeroPrepOption(selected)) return '∅';
  return selected;
}

/**
 * Interactive fill-in-the-blank preposition drill with clickable chips,
 * instant visual feedback, explanations, and French audio playback.
 */
export function PrepositionDrill({ items }: Props) {
  const [selectedById, setSelectedById] = useState<Record<string, string>>({});

  const pickOption = (itemId: string, option: string) => {
    setSelectedById((prev) => ({ ...prev, [itemId]: option }));
  };

  const resetAll = () => {
    setSelectedById({});
  };

  const answeredCount = items.filter((item) => selectedById[item.id] !== undefined).length;
  const correctCount = items.filter((item) => selectedById[item.id] === item.answer).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm" style={MUTED}>
          Score:{' '}
          <strong style={{ color: 'var(--mk-ink)' }}>
            {correctCount}/{items.length}
          </strong>{' '}
          {answeredCount === items.length && correctCount === items.length && '— Perfect!'}
        </p>
        {answeredCount > 0 && (
          <button
            type="button"
            onClick={resetAll}
            className="mk-focus inline-flex items-center gap-1.5 text-xs font-semibold mk-link"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset drill
          </button>
        )}
      </div>

      <div className="space-y-4">
        {items.map((item, idx) => {
          const picked = selectedById[item.id];
          const submitted = picked !== undefined;
          const isCorrect = picked === item.answer;
          const elides = picked !== undefined && /['’]$/.test(picked);
          const trailingText =
            elides && item.sentenceAfter.startsWith(' ')
              ? item.sentenceAfter.slice(1)
              : item.sentenceAfter;

          return (
            <div key={item.id} className="mk-card rounded-2xl p-5 md:p-6 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <p
                  className="text-xs font-semibold uppercase tracking-wide"
                  style={{ color: 'var(--mk-accent)' }}
                >
                  Sentence {idx + 1} of {items.length}
                </p>
                {submitted && (
                  <AudioSpeakButton
                    text={item.fullSentenceFr}
                    label="Hear full sentence"
                    compact
                  />
                )}
              </div>

              <div className="space-y-1">
                <Fr as="p" className="text-base md:text-lg font-medium leading-relaxed">
                  {item.sentenceBefore}
                  <span
                    className="inline-block min-w-[3.2rem] text-center font-semibold px-2 py-0.5 mx-0.5 rounded-lg border-b-2 transition-colors"
                    style={{
                      borderColor: !submitted
                        ? 'var(--mk-accent)'
                        : isCorrect
                          ? 'var(--mk-good)'
                          : 'var(--mk-bad)',
                      background: !submitted
                        ? 'var(--mk-accent-soft)'
                        : isCorrect
                          ? 'color-mix(in srgb, var(--mk-good) 14%, transparent)'
                          : 'color-mix(in srgb, var(--mk-bad) 14%, transparent)',
                      color: !submitted
                        ? 'var(--mk-accent)'
                        : isCorrect
                          ? 'var(--mk-good)'
                          : 'var(--mk-bad)',
                    }}
                  >
                    {formatGapDisplay(picked)}
                  </span>
                  {trailingText}
                </Fr>
                <p className="text-sm" style={FAINT}>
                  {item.english}
                </p>
              </div>

              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label={`Choose preposition for sentence ${idx + 1}`}
              >
                {item.options.map((opt) => {
                  const isPicked = picked === opt;
                  const isAnswer = opt === item.answer;
                  let borderColor = 'var(--mk-hairline-strong)';
                  let background = 'var(--mk-surface)';

                  if (submitted) {
                    if (isAnswer) {
                      borderColor = 'var(--mk-good)';
                      background = 'color-mix(in srgb, var(--mk-good) 14%, transparent)';
                    } else if (isPicked && !isCorrect) {
                      borderColor = 'var(--mk-bad)';
                      background = 'color-mix(in srgb, var(--mk-bad) 14%, transparent)';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => pickOption(item.id, opt)}
                      aria-pressed={isPicked}
                      className="mk-focus rounded-full border px-4 py-2 text-sm font-semibold transition-colors hover:border-[var(--mk-accent)]"
                      style={{ borderColor, background, color: 'var(--mk-ink)' }}
                    >
                      <Fr>{opt}</Fr>
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  role="status"
                  className="rounded-xl border p-3.5 text-sm leading-relaxed flex items-start gap-2.5"
                  style={{
                    borderColor: isCorrect ? 'var(--mk-good)' : 'var(--mk-bad)',
                    background: isCorrect
                      ? 'color-mix(in srgb, var(--mk-good) 10%, transparent)'
                      : 'color-mix(in srgb, var(--mk-bad) 10%, transparent)',
                  }}
                >
                  {isCorrect ? (
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: 'var(--mk-good)' }}
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: 'var(--mk-bad)' }}
                      aria-hidden="true"
                    />
                  )}
                  <div className="space-y-1">
                    <p
                      className="font-semibold"
                      style={{ color: isCorrect ? 'var(--mk-good)' : 'var(--mk-bad)' }}
                    >
                      {isCorrect
                        ? 'Correct!'
                        : `Not quite — answer: ${item.answer}`}
                    </p>
                    <p style={MUTED}>{item.explanation}</p>
                    <p className="text-xs font-medium pt-0.5" style={{ color: 'var(--mk-ink)' }}>
                      Full sentence: <Fr>{item.fullSentenceFr}</Fr>
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
