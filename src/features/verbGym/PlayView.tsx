import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, ArrowRight, Check, CheckCheck, Eye, Languages, Lightbulb, Table2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Stat } from '../../components/ui/Stat';
import { enter, enterReduced } from '../../components/motion/variants';
import { useSfxOnChange } from '../../services/sound/useSfx';
import type { Speaker, Speed } from './audio';
import type { Verb } from '../../domain/conjugation/types';
import { ChoiceAnswer, SayAnswer, TypeAnswer } from './AnswerBoxes';
import { currentAnswer, currentVerb, hintFor, type Attempt, type Run } from './game';
import { diagnosisLine, headline, whyLines, type Tone } from './feedbackText';
import { FORM_INFO, promptSubject } from './forms';
import { FormChip, ListenButtons, TenseTable } from './parts';
import { soundAlikes } from './sound';
import { creditOf } from './game';

interface Props {
  run: Run;
  speaker: Speaker;
  onTyped: (text: string) => void;
  onSpoken: (text: string) => void;
  onChoice: (id: string) => void;
  onSkip: () => void;
  onHint: () => void;
  onListen: (speed: Speed) => void;
  onNext: () => void;
  /** Say mode, then "type it instead". */
  onFallbackToType: () => void;
  onEnd: () => void;
}

const TONE_CLASS: Record<Tone, string> = {
  perfect: 'text-progress-text',
  close: 'text-info-text',
  miss: 'text-correction-text',
};

const MODE_LABEL = {
  type: 'Type it',
  say: 'Say it',
  'hear-spell': 'Hear it, pick it',
  'hear-tense': 'Hear it, name the tense',
} as const;

/**
 * The play screen (Design System v2): where you are, the question, the answer
 * (typed, said or picked), and — once it is in — the form as it is written,
 * what was wrong, and the rule. Colour carries meaning (progress = right,
 * info = nearly, correction = not), never alone. The only movement is the
 * named `enter`.
 */
export function PlayView(props: Props) {
  const { run, onEnd } = props;
  const reduced = useReducedMotion();
  const rise = reduced ? enterReduced : enter;
  const answered = run.attempts.length;
  const credit = run.attempts.reduce((n, a) => n + creditOf(a.outcome), 0);
  const percent = answered ? Math.round((credit / answered) * 100) : null;

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4 px-4 pb-8 pt-4 md:px-8">
      <motion.div variants={rise} initial="hidden" animate="show" className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[14px] font-semibold text-ink" data-testid="verbgym-progress">
          Question {answered + (run.phase === 'answering' ? 1 : 0)}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {percent !== null && (
            <Stat role="neutral" title="Right so far (a missing accent counts half)">
              <span data-testid="verbgym-accuracy">{percent}%</span> right
            </Stat>
          )}
          <Stat role="neutral" title="Points this run">
            <span data-testid="verbgym-score">{run.score}</span> pts
          </Stat>
          {run.streak >= 2 && (
            <Stat role="progress" soft icon={<CheckCheck size={14} />} title="Clean answers in a row">
              {run.streak} in a row
            </Stat>
          )}
          <Button variant="quiet" size="sm" onClick={onEnd} data-testid="verbgym-end">End run</Button>
        </div>
      </motion.div>
      <QuestionBody key={answered} {...props} rise={rise} />
    </div>
  );
}

function Prompt({ run, verb }: { run: Run; verb: Verb }) {
  const q = run.current;
  const info = FORM_INFO[q.form];
  const subject = promptSubject(q.form, q.subject);
  const imperative = q.form === 'imperatif';
  return (
    <>
      <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        {q.subject === null ? (
          <p className="text-[22px] font-semibold text-ink">{info.fr} of</p>
        ) : imperative ? (
          <p className="text-[26px] font-semibold text-ink" lang="fr">({q.subject})</p>
        ) : (
          <p className="text-[26px] font-semibold text-ink" lang="fr" data-testid="verbgym-subject">{subject}</p>
        )}
        {q.subject !== null && <span aria-hidden="true" className="inline-block h-1 w-16 translate-y-[-4px] rounded-pill bg-hairline-strong" />}
        <p className="text-[22px] font-semibold text-action-text" lang="fr" data-testid="verbgym-infinitive">({verb.inf})</p>
      </div>
      <p className="mt-1 text-[14px] text-ink-muted" lang="en">{verb.en}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <FormChip form={q.form} />
        <p className="text-[13px] text-ink-subtle">{info.idea}</p>
      </div>
    </>
  );
}

function QuestionBody({ run, speaker, rise, ...on }: Props & { rise: typeof enter }) {
  const verb = currentVerb(run);
  const answer = currentAnswer(run);
  const q = run.current;
  const attempt: Attempt | null = run.phase === 'feedback' ? run.attempts[run.attempts.length - 1] ?? null : null;
  const hearing = q.mode === 'hear-spell' || q.mode === 'hear-tense';

  const [value, setValue] = useState('');
  const [showTable, setShowTable] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLDivElement>(null);

  // A new question: say the line. (The key remounts this body for every question, so this runs once each.)
  useEffect(() => {
    if (hearing) on.onListen('normal');
    // the question is the trigger; its closures are fresh each render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Put the cursor in the box — also when Say it falls back to typing.
  useEffect(() => {
    if (q.mode === 'type') inputRef.current?.focus();
  }, [q.mode]);

  useEffect(() => {
    if (attempt) nextRef.current?.querySelector('button')?.focus();
  }, [attempt]);

  useSfxOnChange(attempt ? (attempt.outcome === 'correct' ? 'correct' : attempt.outcome === 'wrong' || attempt.outcome === 'skipped' ? 'wrong' : null) : null, attempt ? run.attempts.length : null);

  const canCheck = value.trim() !== '' && run.phase === 'answering';
  const picked = attempt && hearing ? q.options?.find(o => o.label === attempt.given)?.id ?? null : null;

  return (
    <>
      <motion.section variants={rise} initial="hidden" animate="show" className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <p className="text-eyebrow uppercase text-ink-subtle">{MODE_LABEL[q.mode]}</p>

        {hearing ? (
          <>
            <p className="mt-3 text-[18px] font-semibold text-ink">{q.mode === 'hear-spell' ? 'Which did you hear?' : 'Which tense is it?'}</p>
            <p className="mt-1 text-[14px] text-ink-muted">
              The verb is <span lang="fr" className="font-semibold text-action-text">{verb.inf}</span> <span lang="en">({verb.en})</span>.
            </p>
            <div className="mt-4">
              <ListenButtons playing={speaker.playing} heard={run.plays} onListen={s => on.onListen(s)} size={run.phase === 'answering' ? 'lg' : 'md'} secondary={run.phase !== 'answering'} />
              <p className="sr-only" role="status" aria-live="polite">{speaker.playing ? 'Playing' : ''}</p>
            </div>
          </>
        ) : (
          <Prompt run={run} verb={verb} />
        )}

        {run.phase === 'answering' && run.hinted && !hearing && (
          <p className="mt-3 inline-flex items-center gap-2 rounded-control bg-surface-recessed px-3 py-2 text-[15px] text-ink-muted" data-testid="verbgym-hint-text">
            <Lightbulb size={14} aria-hidden="true" />
            Starts with <span lang="fr" className="font-semibold text-ink">{hintFor(answer)}</span>
          </p>
        )}
      </motion.section>

      {run.phase === 'answering' && (
        <motion.section variants={rise} initial="hidden" animate="show" className="flex flex-col gap-4 rounded-card border border-hairline bg-surface p-5 shadow-card">
          {q.mode === 'type' && (
            <>
              <TypeAnswer value={value} onChange={setValue} onSubmit={() => canCheck && on.onTyped(value)} onEscape={on.onEnd} inputRef={inputRef} placeholder={placeholderFor(verb, answer.form)} />
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <Button size="lg" disabled={!canCheck} onClick={() => on.onTyped(value)} className="sm:min-w-[160px]" data-testid="verbgym-check">
                  <Check size={16} aria-hidden="true" />
                  Check
                </Button>
                <Button variant="quiet" size="md" disabled={run.hinted} onClick={on.onHint} data-testid="verbgym-hint">
                  <Eye size={14} aria-hidden="true" />
                  Hint (half points)
                </Button>
                <Button variant="quiet" size="md" onClick={on.onSkip} className="sm:ml-auto" data-testid="verbgym-skip">I don’t know</Button>
              </div>
            </>
          )}
          {q.mode === 'say' && (
            <>
              <SayAnswer onSubmit={on.onSpoken} onTypeInstead={on.onFallbackToType} />
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="quiet" size="md" onClick={on.onFallbackToType} data-testid="verbgym-type-instead">Type it instead</Button>
                <Button variant="quiet" size="md" onClick={on.onSkip} data-testid="verbgym-skip">I don’t know</Button>
              </div>
            </>
          )}
          {hearing && q.options && (
            <>
              <ChoiceAnswer options={q.options} picked={null} correctId={null} onPick={on.onChoice} />
              <div className="flex justify-end">
                <Button variant="quiet" size="md" onClick={on.onSkip} data-testid="verbgym-skip">I couldn’t tell</Button>
              </div>
            </>
          )}
        </motion.section>
      )}

      {attempt && hearing && q.options && (
        <motion.section variants={rise} initial="hidden" animate="show" className="rounded-card border border-hairline bg-surface p-5 shadow-card">
          <ChoiceAnswer options={q.options} picked={picked ?? ''} correctId={q.correctId ?? null} onPick={() => undefined} />
        </motion.section>
      )}

      {attempt && (
        <Feedback
          run={run}
          verb={verb}
          attempt={attempt}
          answerPhrase={answer.phrase}
          showTable={showTable}
          onToggleTable={() => setShowTable(s => !s)}
          nextRef={nextRef}
          onNext={on.onNext}
          speaker={speaker}
          rise={rise}
        />
      )}
    </>
  );
}

function placeholderFor(verb: Verb, form: string): string {
  if (form === 'participe-passe' || form === 'participe-present') return 'Type the participle…';
  return verb.reflexive ? 'Type it, with the pronoun…' : 'Type the verb…';
}

function Feedback({
  run, verb, attempt, answerPhrase, showTable, onToggleTable, nextRef, onNext, speaker, rise,
}: {
  run: Run;
  verb: Verb;
  attempt: Attempt;
  answerPhrase: string;
  showTable: boolean;
  onToggleTable: () => void;
  nextRef: React.RefObject<HTMLDivElement>;
  onNext: () => void;
  speaker: Speaker;
  rise: typeof enter;
}) {
  const q = attempt.q;
  const head = headline(attempt.outcome, attempt.bySound);
  const right = attempt.outcome === 'correct';
  const answer = currentAnswer(run);
  const hearing = q.mode === 'hear-spell' || q.mode === 'hear-tense';
  const alikes = (q.mode === 'say' || hearing) ? soundAlikes(verb, q.form, answer) : [];
  const showGiven = !hearing && attempt.outcome !== 'skipped' && attempt.given.trim() !== '';
  const why = right ? [] : whyLines(verb, q.form);

  return (
    <motion.section
      variants={rise}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-4 rounded-card border border-hairline bg-surface p-5 shadow-card"
      data-testid="verbgym-feedback"
      data-tone={head.tone}
      data-outcome={attempt.outcome}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`flex items-center gap-2 text-section ${TONE_CLASS[head.tone]}`} data-testid="verbgym-headline">
          {head.tone === 'perfect' ? <Check size={20} aria-hidden="true" /> : <AlertTriangle size={20} aria-hidden="true" />}
          {head.text}
        </p>
        <div className="flex items-center gap-2">
          {attempt.hinted && <Stat role="neutral" soft icon={<Lightbulb size={14} />}>Hint used</Stat>}
          <Stat role="neutral" soft>+{attempt.points}</Stat>
        </div>
      </div>

      <div>
        <p className="text-eyebrow uppercase text-ink-subtle">{FORM_INFO[q.form].fr} of {verb.inf}</p>
        <p className="mt-1.5 text-[24px] font-semibold leading-[1.3] text-ink" lang="fr" data-testid="verbgym-correct">{answerPhrase}</p>
        {answer.alts.length > 0 && <p className="mt-1 text-[14px] text-ink-muted" lang="fr">Also right: {answer.alts.join(', ')}</p>}
      </div>

      {showGiven && !right && (
        <div>
          <p className="mb-1 text-eyebrow uppercase text-ink-subtle">{q.mode === 'say' ? 'We heard' : 'You wrote'}</p>
          <p className="text-[18px] font-semibold text-ink-muted" lang="fr" data-testid="verbgym-given">“{attempt.given.trim()}”</p>
        </div>
      )}

      {attempt.diagnoses.length > 0 && (
        <ul className="flex flex-col gap-1.5 text-[14px] leading-[1.5] text-ink-muted" data-testid="verbgym-diagnoses">
          {attempt.diagnoses.map((d, i) => (
            <li key={i}>{diagnosisLine(d, { verb, form: q.form, subject: q.subject })}</li>
          ))}
        </ul>
      )}

      {alikes.length > 0 && (
        <p className="flex items-start gap-2 text-[14px] leading-[1.5] text-ink-muted" data-testid="verbgym-alikes">
          <Languages size={14} className="mt-1 shrink-0" aria-hidden="true" />
          <span>
            These sound the same, so only the spelling tells them apart: <span lang="fr" className="font-semibold text-ink">{[answerPhrase, ...alikes].join(' · ')}</span>.
          </span>
        </p>
      )}

      {why.length > 0 && (
        <ul className="flex flex-col gap-1.5 rounded-control bg-surface-recessed p-3 text-[14px] leading-[1.5] text-ink-muted" data-testid="verbgym-why">
          {why.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      )}

      <div>
        <Button variant="quiet" size="sm" onClick={onToggleTable} aria-expanded={showTable} data-testid="verbgym-table-toggle">
          <Table2 size={14} aria-hidden="true" />
          {showTable ? 'Hide the whole tense' : 'Show the whole tense'}
        </Button>
        {showTable && (
          <div className="mt-2 rounded-control border border-hairline p-2">
            <TenseTable verb={verb} form={q.form} highlight={q.subject ?? '-'} onSpeak={text => void speaker.speak(text)} />
          </div>
        )}
      </div>

      <div ref={nextRef} className="flex justify-end">
        <Button size="lg" onClick={onNext} className="sm:min-w-[180px]" data-testid="verbgym-next">
          Next
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </motion.section>
  );
}
