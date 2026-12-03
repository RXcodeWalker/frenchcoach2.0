import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { SpotTheTrapQuestion } from '../../../data/reference/falseFriends/types';
import { FAINT, MUTED } from '../../publicContent/styles';

interface Props {
  questions: readonly SpotTheTrapQuestion[];
}

interface AnswerState {
  selectedIndex: number;
  isCorrect: boolean;
}

/**
 * Interactive "Spot the Trap" mini-quiz with instant feedback and explanations.
 */
export function SpotTheTrapQuiz({ questions }: Props) {
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});

  const selectOption = (q: SpotTheTrapQuestion, index: number) => {
    setAnswers((prev) => ({
      ...prev,
      [q.id]: {
        selectedIndex: index,
        isCorrect: index === q.correctIndex,
      },
    }));
  };

  const resetAll = () => setAnswers({});

  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = questions.filter((q) => answers[q.id]?.isCorrect).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm" style={MUTED}>
          Score:{' '}
          <strong style={{ color: 'var(--mk-ink)' }}>
            {correctCount}/{questions.length}
          </strong>{' '}
          {answeredCount === questions.length && correctCount === questions.length && '— Trap avoided!'}
        </p>
        {answeredCount > 0 && (
          <button
            type="button"
            onClick={resetAll}
            className="mk-focus inline-flex items-center gap-1.5 text-xs font-semibold mk-link"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset quiz
          </button>
        )}
      </div>

      <div className="space-y-4">
        {questions.map((q, qIdx) => {
          const state = answers[q.id];
          const submitted = state !== undefined;
          const isCorrect = state?.isCorrect ?? false;

          return (
            <div key={q.id} className="mk-card rounded-2xl p-5 md:p-6 space-y-3.5">
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                Trap {qIdx + 1} of {questions.length}
              </p>

              <div>
                <p className="text-base font-semibold leading-snug">{q.prompt}</p>
                {q.promptEn && (
                  <p className="text-sm mt-1" style={FAINT}>
                    {q.promptEn}
                  </p>
                )}
              </div>

              <div className="grid gap-2">
                {q.options.map((opt, optIdx) => {
                  const isPicked = state?.selectedIndex === optIdx;
                  const isAnswer = optIdx === q.correctIndex;
                  let borderColor = 'var(--mk-hairline-strong)';
                  let background = 'var(--mk-surface)';

                  if (submitted) {
                    if (isAnswer) {
                      borderColor = 'var(--mk-good)';
                      background = 'color-mix(in srgb, var(--mk-good) 12%, transparent)';
                    } else if (isPicked && !isCorrect) {
                      borderColor = 'var(--mk-bad)';
                      background = 'color-mix(in srgb, var(--mk-bad) 12%, transparent)';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => selectOption(q, optIdx)}
                      aria-pressed={isPicked}
                      className="mk-focus text-left rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors"
                      style={{ borderColor, background, color: 'var(--mk-ink)' }}
                    >
                      {opt}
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
                  <div>
                    <p
                      className="font-semibold mb-0.5"
                      style={{ color: isCorrect ? 'var(--mk-good)' : 'var(--mk-bad)' }}
                    >
                      {isCorrect ? 'Correct!' : `Not quite — answer: ${q.options[q.correctIndex]}`}
                    </p>
                    <p style={MUTED}>{q.explanation}</p>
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
