import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { buildVerbDrill } from '../../../data/reference/conjugate/conjugationEngine';
import type { VerbEntry } from '../../../data/reference/conjugate/types';
import { Fr } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { AudioButton } from './AudioButton';

export function VerbMiniDrill({ verb }: { verb: VerbEntry }) {
  const questions = useMemo(() => buildVerbDrill(verb), [verb]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = questions[index];
  const isCorrect = selected === current.answer;

  const handleSelect = (option: string) => {
    if (selected !== null) return;
    setSelected(option);
    if (option === current.answer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIndex((prev) => prev + 1);
      setSelected(null);
    }
  };

  const handleReset = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <div
        className="rounded-2xl border mk-hairline p-6 space-y-4"
        style={{ background: 'var(--mk-card)' }}
      >
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
          Drill complete
        </p>
        <p className="font-display text-2xl">
          You scored {score} out of {questions.length} on <Fr>{verb.infinitive}</Fr>
        </p>
        <p className="text-sm leading-relaxed" style={MUTED}>
          {score === questions.length
            ? 'Spot-on across every tense. Try listening to the example sentences above and saying your own versions aloud.'
            : 'Review the highlighted irregular stems in the tables above, then give the drill another quick round.'}
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="mk-cta-secondary mk-focus inline-flex items-center gap-2 rounded-xl border mk-hairline-strong px-4 py-2.5 text-sm font-semibold"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Practise this verb again
        </button>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl border mk-hairline p-6 space-y-5"
      style={{ background: 'var(--mk-card)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
          Question {index + 1} of {questions.length} · {current.tenseLabel}
        </span>
        <span className="text-xs font-medium" style={FAINT}>
          Score: {score}/{questions.length}
        </span>
      </div>

      <div>
        <p className="text-base font-semibold mb-1">{current.prompt}</p>
        <p className="text-sm" style={MUTED}>
          Pronoun: <Fr className="font-semibold">{current.pronoun}</Fr>
        </p>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {current.options.map((option) => {
          const isPicked = selected === option;
          const isAnswer = option === current.answer;
          let borderColor = 'var(--mk-hairline-strong)';
          let background = 'var(--mk-surface)';

          if (selected !== null) {
            if (isAnswer) {
              borderColor = 'var(--mk-good)';
              background = 'color-mix(in srgb, var(--mk-good) 12%, transparent)';
            } else if (isPicked) {
              borderColor = 'var(--mk-bad)';
              background = 'color-mix(in srgb, var(--mk-bad) 12%, transparent)';
            }
          }

          return (
            <button
              key={option}
              type="button"
              onClick={() => handleSelect(option)}
              disabled={selected !== null}
              className="mk-focus rounded-xl border px-4 py-3 text-left text-base font-medium transition-colors flex items-center justify-between gap-3"
              style={{ borderColor, background }}
            >
              <Fr>{option}</Fr>
              {selected !== null && isAnswer && (
                <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--mk-good)' }} aria-hidden="true" />
              )}
              {selected !== null && isPicked && !isAnswer && (
                <XCircle className="w-4 h-4 shrink-0" style={{ color: 'var(--mk-bad)' }} aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div
          className="rounded-xl border mk-hairline p-4 flex flex-wrap items-center justify-between gap-4"
          style={{ background: 'var(--mk-surface)' }}
        >
          <div className="space-y-1 flex-1 min-w-[200px]">
            <p
              className="text-sm font-semibold"
              style={{ color: isCorrect ? 'var(--mk-good)' : 'var(--mk-bad)' }}
            >
              {isCorrect ? 'Correct!' : `Not quite — the form is "${current.answer}".`}
            </p>
            <p className="text-sm" style={MUTED}>
              <Fr className="font-semibold">{current.explanation}</Fr>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <AudioButton
              text={current.spoken}
              label="Hear it"
              ariaLabel={`Listen to ${current.spoken}`}
            />
            <button
              type="button"
              onClick={handleNext}
              className="mk-cta mk-focus rounded-xl px-4 py-2 text-sm font-semibold"
            >
              {index + 1 >= questions.length ? 'See score' : 'Next'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
