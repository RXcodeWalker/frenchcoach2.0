import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Info, Languages, Lightbulb, Turtle, Volume2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { PlayButton } from '../../components/ui/PlayButton';
import { Stat } from '../../components/ui/Stat';
import { enter, enterReduced } from '../../components/motion/variants';
import { TOPICS, type SlotKind } from '../../data/answerBuilder';
import { sayAnswer, type VoiceStatus } from './audio';
import {
  BUILD_ORDER, SPEAK_ORDER, activeSlot, answerText, comparison, isBuilt, sentences, structuresIn, type PlayState,
} from './engine';
import type { PartHeard } from './heard';
import { HeardParts, PartLabel, SignalText } from './parts';
import { SayAnswer } from './SayAnswer';
import { STRUCTURES, slotHint } from './structures';

export interface Note {
  ok: boolean;
  message: string;
}

interface Props {
  state: PlayState;
  index: number;
  total: number;
  /** This is the round's last answer. */
  last: boolean;
  english: boolean;
  note: Note | null;
  voice: VoiceStatus;
  /** Why saying is off, or null when it works. */
  sayOff: string | null;
  heard: { text: string; parts: PartHeard[] } | null;
  onPick: (cardId: string) => void;
  onHeard: (text: string) => void;
  onStopSpeaking: () => void;
  onNext: () => void;
  onToggleEnglish: () => void;
  onEnd: () => void;
}

/**
 * The play screen (Design System v2): the question, the answer growing part by
 * part, the three cards to choose from, and — once it is built — the answer
 * whole, with what each part added counted, then Hear it and Say it. Nothing
 * on it is a mark: the only numbers are counts of what is in the answer.
 */
export function PlayView(props: Props) {
  const { state, index, total, english, onToggleEnglish, onEnd } = props;
  const reduced = useReducedMotion();
  const rise = reduced ? enterReduced : enter;
  const built = isBuilt(state);
  const topic = TOPICS.find(t => t.key === state.q.topic)?.label ?? '';

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4 px-4 pb-8 pt-4 md:px-8">
      <motion.div variants={rise} initial="hidden" animate="show" className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[14px] font-semibold text-ink" data-testid="ab-progress">
          Answer {index + 1} of {total}
        </p>
        <div className="flex items-center gap-2">
          <Button variant="quiet" size="sm" onClick={onToggleEnglish} aria-pressed={english} data-testid="ab-english">
            <Languages size={14} aria-hidden="true" />
            English {english ? 'on' : 'off'}
          </Button>
          <Button variant="quiet" size="sm" onClick={onEnd} data-testid="ab-end">End round</Button>
        </div>
      </motion.div>

      <motion.section variants={rise} initial="hidden" animate="show" className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <p className="text-eyebrow uppercase text-ink-subtle">{topic}</p>
        <h2 className="mt-2 text-[22px] font-semibold leading-[1.3] text-ink" lang="fr" data-testid="ab-question">{state.q.fr}</h2>
        {english && <p className="mt-1 text-[14px] text-ink-muted">{state.q.en}</p>}
      </motion.section>

      <AnswerSoFar {...props} />
      {!built && <Choices {...props} />}
      {built && <Built {...props} />}
    </div>
  );
}

// ── The answer as it grows ───────────────────────────────────────────────────

function AnswerSoFar({ state, english }: Props) {
  const reduced = useReducedMotion();
  const rise = reduced ? enterReduced : enter;
  const slot = activeSlot(state);
  const built = isBuilt(state);
  const parts = BUILD_ORDER.filter(k => state.placed[k]).length;

  return (
    <motion.section variants={rise} initial="hidden" animate="show" className="rounded-card border border-hairline bg-surface p-5 shadow-card" aria-label="Your answer">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-section text-ink">Your answer</h3>
        <Stat role="neutral" soft title="Parts of a developed answer that are in yours">
          <span data-testid="ab-count">{parts}</span> of {BUILD_ORDER.length} parts
        </Stat>
      </div>

      {built ? (
        <p className="mt-3 text-[18px] leading-[1.75] text-ink" lang="fr" data-testid="ab-answer">
          {sentences(state)?.map((s, i) => (
            <span key={i}>
              {i > 0 ? ' ' : ''}
              <SignalText text={s.text} signals={s.signals} />
            </span>
          ))}
        </p>
      ) : (
        <ol className="mt-3 flex flex-col gap-2">
          <li className="rounded-control bg-surface-recessed px-3 py-2.5" data-testid="ab-row-seed">
            <p className="text-eyebrow uppercase text-ink-subtle">Plain answer</p>
            <p className="mt-0.5 text-[16px] text-ink" lang="fr">{state.q.seed.fr}</p>
            {english && <p className="text-[13px] text-ink-subtle">{state.q.seed.en}</p>}
          </li>
          {SPEAK_ORDER.map(k => {
            const card = state.placed[k];
            const given = state.q.given.includes(k);
            const now = k === slot;
            return (
              <li
                key={k}
                data-testid={`ab-row-${k}`}
                data-state={card ? 'filled' : now ? 'active' : 'empty'}
                aria-current={now ? 'step' : undefined}
                className={`rounded-control border px-3 py-2.5 ${
                  card ? 'border-hairline bg-surface' : now ? 'border-action bg-action-soft' : 'border-dashed border-hairline-strong bg-surface'
                }`}
              >
                <div className="flex items-center gap-2">
                  <PartLabel slot={k} />
                  {given && card && <span className="text-[12px] text-ink-subtle">Given</span>}
                </div>
                {card ? (
                  <>
                    <p className="mt-1 text-[16px] text-ink" lang="fr"><SignalText text={card.fr} signals={card.signal ? [card.signal] : []} /></p>
                    {english && <p className="text-[13px] text-ink-subtle">{card.en}</p>}
                  </>
                ) : (
                  <p className="mt-1 text-[14px] text-ink-subtle">
                    {now ? 'Choose it below.' : k === 'connective' && !state.placed.timeFrame ? 'Chosen after the time frame.' : 'Not yet.'}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </motion.section>
  );
}

// ── The three cards ──────────────────────────────────────────────────────────

function Choices({ state, english, note, onPick }: Props) {
  const reduced = useReducedMotion();
  const rise = reduced ? enterReduced : enter;
  const slot = activeSlot(state) as SlotKind;
  const info = STRUCTURES[slot];
  const wrong = state.wrong[slot] ?? [];
  const next = slot === 'connective' ? state.placed.timeFrame : null;

  return (
    <motion.section variants={rise} initial="hidden" animate="show" className="rounded-card border border-hairline bg-surface p-5 shadow-card" aria-label={info.choose}>
      <p className="text-eyebrow uppercase text-action-text">{info.label}</p>
      <h3 className="mt-1 text-section text-ink" data-testid="ab-choose">{info.choose}</h3>
      <p className="mt-0.5 text-[14px] text-ink-muted">{slotHint(slot, state.q.frame)}</p>
      <p className="mt-1 text-[13px] text-ink-subtle">
        Words that signal it: <span lang="fr">{info.signals}</span>
      </p>
      {next && (
        <p className="mt-3 rounded-control bg-surface-recessed px-3 py-2 text-[14px] text-ink-muted" data-testid="ab-leads-into">
          It leads into: <span lang="fr" className="text-ink">“{next.fr}”</span>
        </p>
      )}

      {note && (
        <div
          role="status"
          data-testid="ab-note"
          data-ok={note.ok}
          className={`mt-3 flex gap-2.5 rounded-control p-3 text-[14px] leading-[1.5] ${note.ok ? 'bg-progress-soft text-progress-text' : 'bg-info-soft text-info-text'}`}
        >
          {note.ok ? <Lightbulb size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> : <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />}
          <p>{note.message}</p>
        </div>
      )}

      <div role="group" aria-label={info.choose} className="mt-3 flex flex-col gap-2">
        {state.q.offers[slot].map((card, i) => {
          const off = wrong.includes(card.id);
          return (
            <button
              key={card.id}
              type="button"
              disabled={off}
              onClick={() => onPick(card.id)}
              data-testid={`ab-card-${i}`}
              data-state={off ? 'wrong' : undefined}
              className={`flex min-h-14 flex-col items-start gap-0.5 rounded-control border px-4 py-3 text-left transition-colors duration-state ease-smooth active:scale-[.98]
                ${off ? 'border-hairline bg-track text-ink-subtle' : 'border-hairline-strong bg-surface text-ink hover:bg-track'}`}
            >
              <span className="text-[17px] font-semibold" lang="fr">{card.fr}</span>
              {english && <span className="text-[13px] font-normal text-ink-muted">{card.en}</span>}
              {off && <span className="text-[12px] font-semibold uppercase text-ink-muted">Not this one</span>}
            </button>
          );
        })}
      </div>
    </motion.section>
  );
}

// ── The finished answer ──────────────────────────────────────────────────────

function Built({ state, voice, sayOff, heard, last, onHeard, onStopSpeaking, onNext }: Props) {
  const reduced = useReducedMotion();
  const rise = reduced ? enterReduced : enter;
  const text = answerText(state) ?? '';
  const { plain, built } = comparison(state);
  const found = structuresIn(state);
  const canHear = voice === 'ready';
  const frames = (f: ('present' | 'past' | 'future')[]) => f.join(' + ');

  return (
    <>
      <motion.section variants={rise} initial="hidden" animate="show" className="rounded-card border border-hairline bg-surface p-5 shadow-card" data-testid="ab-built">
        <h3 className="text-section text-ink">What each part added</h3>
        <p className="mt-0.5 text-[14px] text-ink-muted">Count them: the words in bold above are what carries each one.</p>
        <ul className="mt-3 flex flex-col gap-3" data-testid="ab-structures">
          {found.map(f => (
            <li key={f.slot} className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <PartLabel slot={f.slot} />
                {f.signal && <span className="text-[16px] font-semibold text-ink" lang="fr">{f.signal.replace(/,$/, '')}</span>}
              </div>
              <p className="text-[13px] text-ink-muted">{STRUCTURES[f.slot].does}</p>
            </li>
          ))}
        </ul>
        <table className="mt-4 w-full text-left text-[14px]" data-testid="ab-compare">
          <caption className="sr-only">The plain answer and the one you built</caption>
          <thead>
            <tr className="text-[13px] text-ink-subtle">
              <th scope="col" className="py-1 pr-3 font-normal"><span className="sr-only">Count</span></th>
              <th scope="col" className="py-1 pr-3 font-semibold">Plain answer</th>
              <th scope="col" className="py-1 font-semibold">Your answer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            <tr><th scope="row" className="py-2 pr-3 font-normal text-ink-muted">Parts</th><td className="font-numeral text-ink">{plain.parts}</td><td className="font-numeral text-ink" data-testid="ab-built-parts">{built.parts}</td></tr>
            <tr><th scope="row" className="py-2 pr-3 font-normal text-ink-muted">Sentences</th><td className="font-numeral text-ink">{plain.sentences}</td><td className="font-numeral text-ink">{built.sentences}</td></tr>
            <tr><th scope="row" className="py-2 pr-3 font-normal text-ink-muted">Words</th><td className="font-numeral text-ink">{plain.words}</td><td className="font-numeral text-ink">{built.words}</td></tr>
            <tr><th scope="row" className="py-2 pr-3 font-normal text-ink-muted">Time frames</th><td className="text-ink">{frames(plain.frames)}</td><td className="text-ink" data-testid="ab-built-frames">{frames(built.frames)}</td></tr>
          </tbody>
        </table>
      </motion.section>

      <motion.section variants={rise} initial="hidden" animate="show" className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <h3 className="text-section text-ink">Now say it</h3>
        <p className="mt-0.5 text-[14px] text-ink-muted">A developed answer only helps if it comes out of your mouth. Hear it once, then say it yourself.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {canHear ? (
            <>
              <PlayButton play={() => sayAnswer(text)} label="Hear it" icon={<Volume2 size={16} aria-hidden="true" />} variant="secondary" size="md" testId="ab-hear" />
              <PlayButton play={() => sayAnswer(text, true)} label="Slower" icon={<Turtle size={16} aria-hidden="true" />} variant="quiet" size="md" testId="ab-slow" />
            </>
          ) : (
            <p className="text-[13px] text-ink-subtle" data-testid="ab-no-voice">
              {voice === 'none' ? 'Hear it is off: this device has no French voice in its speech settings.' : 'Checking for a French voice…'}
            </p>
          )}
        </div>
        <div className="mt-4">
          <SayAnswer onHeard={onHeard} onStart={onStopSpeaking} said={heard !== null} offReason={sayOff} />
        </div>
        {heard && (
          <div className="mt-4 flex flex-col gap-3" data-testid="ab-heard">
            <div className="rounded-control bg-surface-recessed p-3">
              <p className="text-eyebrow uppercase text-ink-subtle">We heard</p>
              <p className="mt-1 text-[16px] text-ink" lang="fr" data-testid="ab-heard-text">
                {heard.text === '' ? 'Nothing. Try again, a little closer to the microphone.' : `“${heard.text}”`}
              </p>
            </div>
            {heard.text !== '' && (
              <>
                <p className="text-[14px] text-ink" data-testid="ab-heard-count">
                  The captions picked up {heard.parts.filter(p => p.heard).length} of the {heard.parts.length} parts.
                </p>
                <HeardParts parts={heard.parts} />
                <p className="text-[13px] leading-[1.5] text-ink-subtle">
                  Captions miss words, so a part that was not picked up may still have been said. This checks that the parts were there, not how you sounded.
                </p>
              </>
            )}
          </div>
        )}
      </motion.section>

      <motion.div variants={rise} initial="hidden" animate="show" className="flex">
        <Button size="lg" variant={heard ? 'primary' : 'secondary'} onClick={onNext} className="sm:min-w-[220px]" data-testid="ab-next">
          {last ? 'See the round' : 'Next answer'}
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </motion.div>
    </>
  );
}
