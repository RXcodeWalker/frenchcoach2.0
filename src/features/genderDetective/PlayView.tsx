import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, ArrowRight, Check, CheckCheck, Lightbulb, Zap } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Stat } from '../../components/ui/Stat';
import { enter, enterReduced, fill } from '../../components/motion/variants';
import { useSfxOnChange } from '../../services/sound/useSfx';
import { ClockBar, Strikes } from '../gameKit/parts';
import { MAX_STRIKES, BLITZ_MS, crossedOut, currentQuestion, hintAvailable, hintFor, type Attempt, type GameState, type Question } from './engine';
import { breakerPrompt, revealFor } from './reveal';
import { HearButton, StrengthTag, WordWithEnding } from './parts';

interface Props {
  game: GameState;
  canHear: boolean;
  onPick: (choice: string) => void;
  onHint: () => void;
  onNext: () => void;
}

/** The gender buttons: the article that goes with each, spelled out so it is not colour alone. */
const GENDERS = [
  { id: 'm', article: 'un', name: 'Masculine', keys: ['m', '1', 'ArrowLeft'] },
  { id: 'f', article: 'une', name: 'Feminine', keys: ['f', '2', 'ArrowRight'] },
] as const;

/**
 * The play screen (Design System v2): where you are and what you've scored, the
 * word under investigation, the choice, and — once you answer — the word with
 * its article, the rule that applies and how far to trust it. Colour carries
 * meaning (progress = right, correction = not), never alone. In a beat-the-clock
 * round a right answer skips the explanation and goes straight on; a wrong one
 * stops the clock so the answer can be read.
 */
export function PlayView({ game, canHear, onPick, onHint, onNext }: Props) {
  const reduced = useReducedMotion();
  const rise = reduced ? enterReduced : enter;
  const question = currentQuestion(game);
  const attempt: Attempt | null = game.phase === 'feedback' ? game.attempts[game.attempts.length - 1] ?? null : null;
  const blitz = game.setup.pace === 'blitz';
  const nextRef = useRef<HTMLDivElement>(null);

  // After an answer, Enter goes on.
  useEffect(() => {
    if (attempt) nextRef.current?.querySelector('button')?.focus();
  }, [attempt]);

  // Keyboard: M / F (or 1 / 2, or the arrows) answer a call; 1–4 pick a word in a rule-breaker.
  useEffect(() => {
    if (game.phase !== 'answering' || !question) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (question.kind === 'breaker') {
        const index = Number(e.key) - 1;
        const option = question.options[index];
        if (option && !(game.hinted && crossedOut(question).includes(option.id))) {
          e.preventDefault();
          onPick(option.id);
        }
        return;
      }
      const hit = GENDERS.find(g => (g.keys as readonly string[]).includes(e.key.length === 1 ? e.key.toLowerCase() : e.key));
      if (hit) {
        e.preventDefault();
        onPick(hit.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game.phase, game.hinted, question, onPick]);

  useSfxOnChange(attempt ? (attempt.correct ? 'correct' : 'wrong') : null, attempt ? game.attempts.length : null);
  useSfxOnChange(blitz && game.flash ? 'correct' : null, game.flash ? game.attempts.length : null);

  if (!question) return null;
  const total = game.questions.length;
  const answered = game.attempts.length;

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4 px-4 pb-8 pt-4 md:px-8">
      <motion.div variants={rise} initial="hidden" animate="show" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[14px] font-semibold text-ink" data-testid="gender-progress">
            {blitz ? `Question ${answered + (game.phase === 'feedback' ? 0 : 1)}` : `Question ${Math.min(game.index + 1, total)} of ${total}`}
          </p>
          <div className="flex items-center gap-2">
            {blitz && <Strikes used={game.strikes} total={MAX_STRIKES} />}
            <Stat role="neutral" title="Points this round">
              <span data-testid="gender-score">{game.score}</span> pts
            </Stat>
            {game.streak >= 2 && (
              <Stat role="progress" soft icon={<CheckCheck size={14} />} title="Right answers in a row">
                {game.streak} in a row
              </Stat>
            )}
          </div>
        </div>
        {blitz && game.remainingMs !== null ? (
          <ClockBar remainingMs={game.remainingMs} totalMs={BLITZ_MS} paused={game.phase === 'feedback'} />
        ) : (
          <div className="h-1.5 w-full overflow-hidden rounded-pill bg-track" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered} aria-label="Round progress">
            <motion.div className="h-full rounded-pill bg-progress" initial={false} animate={{ width: `${(answered / total) * 100}%` }} transition={reduced ? { duration: 0 } : fill(0)} />
          </div>
        )}
      </motion.div>

      <motion.section key={question.id} variants={rise} initial="hidden" animate="show" className="rounded-card border border-hairline bg-surface p-5 shadow-card" data-testid="gender-question" data-kind={question.kind}>
        <QuestionBody game={game} question={question} attempt={attempt} onPick={onPick} />

        {game.phase === 'answering' && blitz && game.flash && (
          <p className="mt-4 flex items-center gap-2 text-[13px] text-progress-text" data-testid="gender-flash" aria-live="polite">
            <Check size={14} aria-hidden="true" />
            {revealFor(game.flash).phrase} · +{game.flash.points}
          </p>
        )}

        {game.phase === 'answering' && <HintArea game={game} question={question} onHint={onHint} />}
      </motion.section>

      {attempt && <Feedback attempt={attempt} blitz={blitz} last={!blitz && game.index + 1 >= total} canHear={canHear} nextRef={nextRef} onNext={onNext} />}
    </div>
  );
}

function QuestionBody({ game, question, attempt, onPick }: { game: GameState; question: Question; attempt: Attempt | null; onPick: (choice: string) => void }) {
  const answering = game.phase === 'answering';

  if (question.kind === 'breaker') {
    const prompt = breakerPrompt(question.rule);
    const out = game.hinted ? crossedOut(question) : [];
    return (
      <>
        <p className="text-eyebrow uppercase text-ink-subtle">Rule-breaker</p>
        <p className="mt-2 text-[17px] font-semibold leading-[1.4] text-ink" data-testid="gender-headline">{prompt.headline}</p>
        <p className="mt-0.5 text-[15px] leading-[1.5] text-ink-muted">{prompt.question}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {question.options.map((o, i) => {
            const isOdd = o.id === question.odd;
            const picked = attempt?.choice === o.id;
            const struck = out.includes(o.id);
            const state = !attempt ? undefined : isOdd ? 'odd' : picked ? 'wrong' : 'other';
            return (
              <button
                key={o.id}
                type="button"
                disabled={!answering || struck}
                onClick={() => onPick(o.id)}
                aria-keyshortcuts={String(i + 1)}
                data-testid={`gender-option-${i}`}
                data-state={state}
                className={`flex min-h-[84px] flex-col items-start justify-center gap-0.5 rounded-card border p-3.5 text-left transition-colors duration-state ease-smooth active:scale-[.98] disabled:active:scale-100
                  ${state === 'odd' ? 'border-progress bg-progress-soft' : state === 'wrong' ? 'border-correction bg-correction-soft' : struck ? 'border-hairline bg-surface-recessed opacity-60' : 'border-hairline-strong bg-surface hover:bg-track'}`}
              >
                <span className={`text-[20px] font-semibold leading-[1.2] text-ink ${struck ? 'line-through' : ''}`} lang="fr">
                  {o.fr}
                </span>
                <span className="text-[13px] text-ink-muted" lang="en">{o.en}</span>
                {state === 'odd' && (
                  <span className="mt-1 flex items-center gap-1 text-[12px] font-semibold text-progress-text">
                    <Check size={12} aria-hidden="true" /> The exception
                  </span>
                )}
                {state === 'wrong' && (
                  <span className="mt-1 flex items-center gap-1 text-[12px] font-semibold text-correction-text">
                    <AlertTriangle size={12} aria-hidden="true" /> Follows the rule
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </>
    );
  }

  const isTwin = question.kind === 'twin';
  const word = isTwin ? question.twin.fr : question.noun.fr;
  const gloss = isTwin ? (question.gender === 'm' ? question.twin.m : question.twin.f) : question.noun.en;
  const ending = !isTwin && attempt ? revealFor(attempt).ending : game.hintShown && !isTwin ? hintFor(question)?.ending : undefined;
  const eyebrow = isTwin ? 'Twin words' : question.noun.say ? 'Which gender is this country?' : 'Which gender?';

  return (
    <>
      <p className="text-eyebrow uppercase text-ink-subtle">{eyebrow}</p>
      <p className="mt-3 text-center text-[40px] font-semibold leading-[1.1] text-ink" data-testid="gender-word">
        <WordWithEnding word={word} ending={ending} />
      </p>
      <p className="mt-2 text-center text-[16px] text-ink-muted" lang="en" data-testid="gender-gloss">
        {isTwin ? `meaning “${gloss}”` : gloss}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {GENDERS.map(g => {
          const correctId = isTwin ? question.gender : question.noun.gender;
          const state = !attempt ? undefined : g.id === correctId ? 'right' : attempt.choice === g.id ? 'wrong' : 'other';
          return (
            <button
              key={g.id}
              type="button"
              disabled={!answering}
              onClick={() => onPick(g.id)}
              aria-keyshortcuts={g.keys.join(' ')}
              data-testid={`gender-pick-${g.id}`}
              data-state={state}
              className={`flex min-h-[76px] flex-col items-center justify-center gap-0.5 rounded-card border p-3 transition-colors duration-state ease-smooth active:scale-[.98] disabled:active:scale-100
                ${state === 'right' ? 'border-progress bg-progress-soft' : state === 'wrong' ? 'border-correction bg-correction-soft' : 'border-hairline-strong bg-surface hover:bg-track'}`}
            >
              <span className="text-[22px] font-semibold text-ink" lang="fr">{g.article}</span>
              <span className="text-[13px] text-ink-muted">{g.name}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 hidden text-center text-[12px] text-ink-subtle md:block">Keys: M or 1 for masculine, F or 2 for feminine</p>
    </>
  );
}

function HintArea({ game, question, onHint }: { game: GameState; question: Question; onHint: () => void }) {
  const hint = game.hintShown ? hintFor(question) : null;
  if (hint && question.kind !== 'breaker') {
    return (
      <p className="mt-4 flex gap-2 rounded-control bg-info-soft p-3 text-[14px] leading-[1.5] text-info-text" data-testid="gender-hint">
        <Lightbulb size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
        {hint.text}
      </p>
    );
  }
  if (hint) return <p className="mt-4 text-[13px] text-ink-subtle" data-testid="gender-hint">{hint.text}</p>;
  if (!hintAvailable(game)) return null;
  return (
    <div className="mt-4 flex justify-center">
      <Button variant="quiet" size="sm" onClick={onHint} data-testid="gender-hint-button">
        <Lightbulb size={14} aria-hidden="true" />
        Give me a clue (half points)
      </Button>
    </div>
  );
}

function Feedback({
  attempt, blitz, last, canHear, nextRef, onNext,
}: {
  attempt: Attempt;
  blitz: boolean;
  last: boolean;
  canHear: boolean;
  nextRef: React.RefObject<HTMLDivElement>;
  onNext: () => void;
}) {
  const reduced = useReducedMotion();
  const r = revealFor(attempt);
  const tone = attempt.correct ? 'right' : 'wrong';
  const headline = attempt.correct ? (attempt.caught ? 'Caught the exception!' : attempt.hinted ? 'Right, with a clue' : 'Right') : r.exception ? 'A tricky one: it breaks its rule' : 'Not quite';

  return (
    <motion.section
      variants={reduced ? enterReduced : enter}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-4 rounded-card border border-hairline bg-surface p-5 shadow-card"
      data-testid="gender-feedback"
      data-tone={tone}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`flex items-center gap-2 text-section ${attempt.correct ? 'text-progress-text' : 'text-correction-text'}`} data-testid="gender-verdict">
          {attempt.correct ? <Check size={20} aria-hidden="true" /> : <AlertTriangle size={20} aria-hidden="true" />}
          {headline}
        </p>
        <div className="flex items-center gap-2">
          {attempt.caught && (
            <Stat role="progress" soft icon={<Zap size={14} />} title="A right answer on a word that breaks its rule">
              Exception +5
            </Stat>
          )}
          <Stat role="neutral" soft>+{attempt.points}</Stat>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <HearButton text={r.phrase} disabled={!canHear} />
        <div className="min-w-0">
          <p className="text-[24px] font-semibold leading-[1.25] text-ink" data-testid="gender-phrase">
            <WordWithEnding word={r.phrase} ending={r.ending} />
          </p>
          <p className="text-[14px] text-ink-muted" data-testid="gender-answer-line">{r.answerLine}</p>
        </div>
      </div>

      <div className="flex flex-col gap-2 text-[14px] leading-[1.55] text-ink-muted">
        <p data-testid="gender-rule-line">{r.ruleLine}</p>
        {r.why && <p>Why: {r.why}.</p>}
        {r.followers && (
          <p>
            The other three: <span lang="fr" className="text-ink">{r.followers.join(', ')}</span>.
          </p>
        )}
        {r.rule && (
          <p className="flex flex-wrap items-center gap-2 text-[13px] text-ink-subtle">
            <StrengthTag strength={r.rule.strength} />
            <span>{r.rule.tip}</span>
          </p>
        )}
      </div>

      <div ref={nextRef} className="flex justify-end">
        <Button size="lg" onClick={onNext} className="sm:min-w-[180px]" data-testid="gender-next">
          {blitz ? 'Keep going' : last ? 'See results' : 'Next question'}
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </motion.section>
  );
}
