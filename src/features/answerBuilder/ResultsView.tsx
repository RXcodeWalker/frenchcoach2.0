import { motion, useReducedMotion } from 'framer-motion';
import { Blocks, Mic, Volume2 } from 'lucide-react';
import { PageShell } from '../../components/layout/PageShell';
import { Button } from '../../components/ui/Button';
import { PlayIconButton } from '../../components/ui/PlayButton';
import { StatTile } from '../../components/ui/StatTile';
import { enter, enterReduced } from '../../components/motion/variants';
import { TOPICS, type SlotKind } from '../../data/answerBuilder';
import { useSfxOnChange } from '../../services/sound/useSfx';
import { sayAnswer } from './audio';
import { BUILD_ORDER, answerText, missedSlots, playedSlots, practiceForSlot, sentences, type Practice, type PlayState } from './engine';
import type { PartHeard } from './heard';
import { PartLabel, SignalText } from './parts';
import { STRUCTURES } from './structures';

export interface Result {
  state: PlayState;
  /** The parts the captions picked up, when the learner said it. */
  heard: PartHeard[] | null;
}

interface Props {
  results: Result[];
  /** Whether the browser can say French (adds a play button to each answer). */
  canHear: boolean;
  onAgain: () => void;
  onPractise: (practice: Practice) => void;
  onSetup: () => void;
  onExit: () => void;
}

/**
 * The end of a round: what was built, said aloud or not, and — the part that
 * teaches — which parts were mixed up, with what each one is and the French
 * that signals it. Counts of what is in the answers; no mark, no verdict.
 */
export function ResultsView({ results, canHear, onAgain, onPractise, onSetup, onExit }: Props) {
  useSfxOnChange('complete', true, 200);
  const reduced = useReducedMotion();
  const item = reduced ? enterReduced : enter;

  const chosen = results.reduce((n, r) => n + playedSlots(r.state.q).length, 0);
  const said = results.filter(r => r.heard && r.heard.length > 0).length;
  const mixed = BUILD_ORDER.map(slot => ({ slot, count: results.filter(r => missedSlots(r.state).includes(slot)).length })).filter(m => m.count > 0);
  const most = [...mixed].sort((a, b) => b.count - a.count)[0] as { slot: SlotKind; count: number } | undefined;

  return (
    <PageShell maxWidth="md" gap={16}>
      <motion.section variants={item} className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <p className="text-eyebrow uppercase text-ink-subtle">Round over</p>
        <h2 className="mt-2 text-title text-ink" data-testid="ab-round-title">
          {results.length} {results.length === 1 ? 'answer' : 'answers'} built
        </h2>
        <div className="mt-4 grid grid-cols-3 gap-3">
          <StatTile icon={<Blocks size={16} className="text-info-text" aria-hidden="true" />} value={results.length} label="Answers built" />
          <StatTile icon={<Blocks size={16} className="text-info-text" aria-hidden="true" />} value={chosen} label="Parts you chose" />
          <StatTile icon={<Mic size={16} className="text-info-text" aria-hidden="true" />} value={`${said} of ${results.length}`} label="Said aloud" />
        </div>
      </motion.section>

      <motion.section variants={item} className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <h2 className="text-section text-ink">Worth another look</h2>
        {mixed.length === 0 ? (
          <p className="mt-2 text-[14px] text-ink-muted" data-testid="ab-none-mixed">No part was mixed up this round.</p>
        ) : (
          <>
            <p className="mt-1 text-[13px] text-ink-subtle">A wrong card came before the right one in these parts.</p>
            <ul className="mt-3 divide-y divide-hairline" data-testid="ab-mixed">
              {mixed.map(m => (
                <li key={m.slot} className="py-3">
                  <div className="flex items-center gap-2">
                    <PartLabel slot={m.slot} />
                    <span className="text-[13px] text-ink-muted">mixed up in {m.count} of {results.length}</span>
                  </div>
                  <p className="mt-1.5 text-[14px] text-ink">{STRUCTURES[m.slot].does}</p>
                  <p className="text-[13px] text-ink-subtle" lang="fr">{STRUCTURES[m.slot].signals}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </motion.section>

      <motion.section variants={item} className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <h2 className="text-section text-ink">Your answers</h2>
        <ul className="mt-3 divide-y divide-hairline" data-testid="ab-answers">
          {results.map(r => {
            const text = answerText(r.state);
            const topic = TOPICS.find(t => t.key === r.state.q.topic)?.label ?? '';
            return (
              <li key={r.state.q.promptId} className="flex items-start gap-3 py-4">
                {canHear && text && (
                  <PlayIconButton prominent size={16} label={`Hear the answer to “${r.state.q.fr}”`} icon={<Volume2 size={16} aria-hidden="true" />} play={() => sayAnswer(text)} />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-eyebrow uppercase text-ink-subtle">{topic}</p>
                  <p className="text-[15px] font-semibold text-ink" lang="fr">{r.state.q.fr}</p>
                  <p className="mt-1.5 text-[15px] leading-[1.7] text-ink" lang="fr">
                    {sentences(r.state)?.map((s, i) => (
                      <span key={i}>
                        {i > 0 ? ' ' : ''}
                        <SignalText text={s.text} signals={s.signals} />
                      </span>
                    ))}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </motion.section>

      <motion.div variants={item} className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button size="lg" onClick={onAgain} className="sm:min-w-[180px]" data-testid="ab-again">Another round</Button>
        {most && (
          <Button variant="secondary" size="lg" onClick={() => onPractise(practiceForSlot[most.slot])} data-testid="ab-practise">
            Practise {STRUCTURES[most.slot].label.toLowerCase()}
          </Button>
        )}
        <div className="flex gap-2 sm:ml-auto">
          <Button variant="quiet" size="md" onClick={onSetup}>Change settings</Button>
          <Button variant="quiet" size="md" onClick={onExit}>Back to Explore</Button>
        </div>
      </motion.div>
    </PageShell>
  );
}
