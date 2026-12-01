import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { GrammarQuizQuestion } from '../../../data/reference/grammar/types';
import { Fr } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';

interface Props {
  questions: readonly GrammarQuizQuestion[];
}

function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, ' ');
}

interface QuestionAnswerState {
  selectedIndex: number | null;
  typedValue: string;
  submitted: boolean;
  isCorrect: boolean;
}

/**
 * Interactive 3-question mini-quiz with instant feedback and explanations.
 * Supports both multiple-choice (`mcq`) and typed/chip fill-in (`fill`).
 */
export function GrammarQuiz({ questions }: Props) {
  const [answers, setAnswers] = useState<Record<string, QuestionAnswerState>>({});

  const selectOption = (q: GrammarQuizQuestion, index: number) => {
    const isCorrect = index === q.correctIndex;
    setAnswers((prev) => ({
      ...prev,
      [q.id]: {
        selectedIndex: index,
        typedValue: q.options[index] ?? '',
        submitted: true,
        isCorrect,
      },
    }));
  };

  const updateTyped = (q: GrammarQuizQuestion, value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [q.id]: {
        selectedIndex: null,
        typedValue: value,
        submitted: false,
        isCorrect: false,
      },
    }));
  };

  const submitTyped = (q: GrammarQuizQuestion) => {
    const current = answers[q.id]?.typedValue ?? '';
    const norm = normalizeAnswer(current);
    if (!norm) return;
    const expected = [q.options[q.correctIndex], ...(q.acceptedAnswers ?? [])].map(normalizeAnswer);
    const isCorrect = expected.includes(norm);
    setAnswers((prev) => ({
      ...prev,
      [q.id]: {
        selectedIndex: isCorrect ? q.correctIndex : null,
        typedValue: current,
        submitted: true,
        isCorrect,
      },
    }));
  };

  const resetAll = () => {
    setAnswers({});
  };

  const answeredCount = questions.filter((q) => answers[q.id]?.submitted).length;
  const correctCount = questions.filter((q) => answers[q.id]?.submitted && answers[q.id]?.isCorrect).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm" style={MUTED}>
          Score:{' '}
          <strong style={{ color: 'var(--mk-ink)' }}>
            {correctCount}/{questions.length}
          </strong>{' '}
          {answeredCount === questions.length && correctCount === questions.length && '— Perfect!'}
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
          const submitted = state?.submitted ?? false;
          const isCorrect = state?.isCorrect ?? false;

          return (
            <div key={q.id} className="mk-card rounded-2xl p-5 md:p-6 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                  Question {qIdx + 1} · {q.kind === 'fill' ? 'Fill the gap' : 'Multiple choice'}
                </p>
              </div>

              <div>
                <p className="text-base font-semibold leading-snug">{q.prompt}</p>
                {q.promptEn && (
                  <p className="text-sm mt-1" style={FAINT}>
                    {q.promptEn}
                  </p>
                )}
              </div>

              {q.kind === 'fill' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitTyped(q);
                  }}
                  className="flex flex-wrap items-center gap-2"
                >
                  <input
                    type="text"
                    value={state?.typedValue ?? ''}
                    onChange={(e) => updateTyped(q, e.target.value)}
                    placeholder="Type answer or pick below…"
                    aria-label={`Answer for question ${qIdx + 1}`}
                    className="mk-focus rounded-lg border mk-hairline-strong px-3 py-2 text-sm min-w-[200px] flex-1"
                    style={{ background: 'var(--mk-surface)', color: 'var(--mk-ink)' }}
                  />
                  <button
                    type="submit"
                    className="mk-cta-secondary mk-focus rounded-lg border mk-hairline-strong px-4 py-2 text-sm font-semibold"
                  >
                    Check
                  </button>
                </form>
              )}

              <div className="grid gap-2 sm:grid-cols-2">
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
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--mk-good)' }} aria-hidden="true" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--mk-bad)' }} aria-hidden="true" />
                  )}
                  <div>
                    <p className="font-semibold mb-0.5" style={{ color: isCorrect ? 'var(--mk-good)' : 'var(--mk-bad)' }}>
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
