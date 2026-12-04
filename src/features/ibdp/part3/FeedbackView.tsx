/**
 * The Part 3 practice feedback (ibdp §8, ADR 0020). Per criterion it shows the criterion's own question,
 * then the sourced band descriptor the discussion best matched, quoted verbatim — never the band's
 * mark range, its index, or any number or grade. `marks` in the response is ignored on purpose: marks
 * display arrives only with its own reviewed change (ADR 0020), not because a field is non-null.
 * The learner's evidence quotes are their own words.
 */
import { motion } from 'framer-motion';
import { ORAL_CRITERIA, bandByKey, type Level } from '../../../domain/ibdp';
import { enter } from '../../../components/motion/variants';
import type { OralCriterionFeedback, OralFeedbackResponse } from '../ibdpApi';

export const INSUFFICIENT_COPY = 'Not enough of your French to judge this criterion this time.';
export const DESCRIPTOR_INTRO = 'Your discussion best matched this description:';
export const BELOW_FIRST_COPY = 'Your discussion did not reach the first description for this criterion yet.';
export const PRONUNCIATION_NOTE = 'Pronunciation and intonation are part of this description but can’t be judged from a transcript.';
export const FEEDBACK_FOOTER = 'Practice feedback, not an IB mark. Not affiliated with or endorsed by the International Baccalaureate.';

function CriterionCard({ level, item }: { level: Level; item: OralCriterionFeedback }) {
  const fallback = ORAL_CRITERIA[level].find((c) => c.id === item.criterion);
  // Only a band of THIS drill's own table counts: oral component, this level, this criterion.
  const found = item.status === 'banded' && item.band_key ? bandByKey(item.band_key) : null;
  const hit = found && item.band_key?.startsWith(`oral.${level}.`) && found.criterion.id === item.criterion ? found : null;
  const criterion = hit?.criterion ?? fallback;
  return (
    <motion.section variants={enter} aria-labelledby={`crit-${item.criterion}`} className="surface rounded-card p-5" data-testid={`criterion-${item.criterion}`}>
      <h3 id={`crit-${item.criterion}`} className="text-title text-ink">{criterion?.name ?? item.criterion}</h3>
      {criterion && <p className="mt-1 text-body-s text-ink-muted">{criterion.question}</p>}

      {hit ? (
        hit.bandIndex === 0 ? (
          <p className="mt-3 text-body-base text-ink">{BELOW_FIRST_COPY}</p>
        ) : (
          <div className="mt-3">
            <p className="text-label text-ink-muted">{DESCRIPTOR_INTRO}</p>
            <blockquote className="mt-2 flex flex-col gap-2 border-l-2 border-hairline-strong pl-3 text-body-base text-ink" data-testid={`descriptor-${item.criterion}`}>
              {hit.band.descriptor.map((line) => <p key={line}>{line}</p>)}
            </blockquote>
            {item.criterion === 'A' && <p className="mt-2 text-body-s text-ink-subtle" data-testid="pronunciation-note">{PRONUNCIATION_NOTE}</p>}
          </div>
        )
      ) : (
        <p className="mt-3 text-body-base text-ink" data-testid={`insufficient-${item.criterion}`}>{INSUFFICIENT_COPY}</p>
      )}

      {item.evidence.length > 0 && (
        <ul className="mt-4 flex flex-col gap-3" aria-label="From your discussion">
          {item.evidence.map((e, i) => (
            <li key={i} className="rounded-control surface-recessed p-3">
              <q lang="fr" className="text-body-base text-ink">{e.quote}</q>
              <p className="mt-1 text-body-s text-ink-muted">{e.why}</p>
            </li>
          ))}
        </ul>
      )}

      {item.next_step && (
        <p className="mt-4 text-body-base text-ink"><span className="text-label text-ink-muted">Next step · </span>{item.next_step}</p>
      )}
    </motion.section>
  );
}

export function FeedbackView({ level, feedback }: { level: Level; feedback: OralFeedbackResponse }) {
  // feedback.marks is deliberately never read (ADR 0020: no mark is displayed without its own reviewed change).
  return (
    <div className="flex flex-col gap-5" data-testid="part3-feedback">
      <motion.p variants={enter} role="note" className="rounded-control border border-hairline-strong bg-track p-3 text-body-s text-ink" data-testid="part3-scope-note">
        {feedback.scope_note}
      </motion.p>
      {feedback.criteria.map((item) => <CriterionCard key={item.criterion} level={level} item={item} />)}
      {feedback.coaching && (
        <motion.section variants={enter} aria-label="Coaching" className="surface rounded-card p-5" data-testid="part3-coaching">
          <h3 className="text-title text-ink">Coaching</h3>
          <p className="mt-2 text-body-base text-ink">{feedback.coaching}</p>
        </motion.section>
      )}
      <p className="text-body-s text-ink-subtle" data-testid="part3-footer">{FEEDBACK_FOOTER}</p>
    </div>
  );
}
