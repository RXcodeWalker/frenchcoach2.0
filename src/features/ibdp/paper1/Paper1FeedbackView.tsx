/**
 * The Paper 1 practice feedback (ibdp §5, §8, ADR 0020). Order: how the response fits its task first (context, purpose,
 * audience, text type — each with the learner's own words), then, only when the backend flags it, the guide's p.35 note quoted
 * verbatim, then criteria A, B and C as the sourced descriptor the response best matched, then the word count against the
 * level's range (reported, never judged), coaching and the footer. Never a band's min–max, its index or a grade. Practice
 * marks ("N / max" per criterion + total, labelled an estimate) show only when `marks` is well-formed (owner decision 2026-12-05).
 */
import { motion } from 'framer-motion';
import { PAPER1_CONTEXT_NOTE, PAPER1_CRITERIA, bandByKey, type Level } from '../../../domain/ibdp';
import { enter } from '../../../components/motion/variants';
import { parseIbdpMarks, parseMarksCalibrated, type IbdpMarks, type Paper1Aspect, Paper1CriterionFeedback, Paper1FeedbackResponse, Paper1TaskFitItem, Paper1Verdict } from '../ibdpApi';
import { CriterionMark, MarksTotal } from '../MarksView';
import { INSUFFICIENT_COPY, FEEDBACK_FOOTER } from '../part3/FeedbackView';
import {
  ASPECTS, CONTEXT_NOTE_CITE, CONTEXT_NOTE_LEAD, NOT_JUDGED_COPY, NOT_JUDGED_HEADING, UNCLEAR_COPY, VERDICT_WORDS, WRITING_BELOW_FIRST_COPY, WRITING_DESCRIPTOR_INTRO,
} from './copy';

function TaskFitRow({ id, label, question, item }: { id: Paper1Aspect; label: string; question: string; item: Paper1TaskFitItem | undefined }) {
  const verdict: Paper1Verdict = item?.verdict && item.verdict in VERDICT_WORDS ? item.verdict : 'unclear';
  return (
    <li className="rounded-control surface-recessed p-3" data-testid={`task-fit-${id}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-label text-ink">{label}</p>
        <p className="text-label text-ink-muted" data-testid={`task-fit-${id}-verdict`}>{VERDICT_WORDS[verdict]}</p>
      </div>
      <p className="text-body-s text-ink-subtle">{question}</p>
      {verdict === 'unclear' ? (
        <p className="mt-2 text-body-base text-ink" data-testid={`task-fit-${id}-unclear`}>{UNCLEAR_COPY}</p>
      ) : (
        <>
          {item?.quote && <q lang="fr" className="mt-2 block text-body-base text-ink">{item.quote}</q>}
          {item?.why && <p className="mt-1 text-body-s text-ink-muted">{item.why}</p>}
        </>
      )}
    </li>
  );
}

function CriterionCard({ level, item, marks }: { level: Level; item: Paper1CriterionFeedback; marks: IbdpMarks | null }) {
  const fallback = PAPER1_CRITERIA[level].find((c) => c.id === item.criterion);
  // Only a band of THIS component's own table counts: Paper 1, this level, this criterion.
  const found = item.status === 'banded' && item.band_key ? bandByKey(item.band_key) : null;
  const hit = found && item.band_key?.startsWith(`paper1.${level}.`) && found.criterion.id === item.criterion ? found : null;
  const criterion = hit?.criterion ?? fallback;
  return (
    <motion.section variants={enter} aria-labelledby={`p1-crit-${item.criterion}`} className="surface rounded-card p-5" data-testid={`criterion-${item.criterion}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 id={`p1-crit-${item.criterion}`} className="text-title text-ink">{criterion?.name ?? item.criterion}</h3>
        <CriterionMark id={item.criterion} marks={marks} />
      </div>
      {criterion && <p className="mt-1 text-body-s text-ink-muted">{criterion.question}</p>}

      {hit ? (
        hit.bandIndex === 0 ? (
          <p className="mt-3 text-body-base text-ink">{WRITING_BELOW_FIRST_COPY}</p>
        ) : (
          <div className="mt-3">
            <p className="text-label text-ink-muted">{WRITING_DESCRIPTOR_INTRO}</p>
            <blockquote className="mt-2 flex flex-col gap-2 border-l-2 border-hairline-strong pl-3 text-body-base text-ink" data-testid={`descriptor-${item.criterion}`}>
              {hit.band.descriptor.map((line) => <p key={line}>{line}</p>)}
            </blockquote>
          </div>
        )
      ) : (
        <p className="mt-3 text-body-base text-ink" data-testid={`insufficient-${item.criterion}`}>{INSUFFICIENT_COPY}</p>
      )}

      {item.evidence.length > 0 && (
        <ul className="mt-4 flex flex-col gap-3" aria-label="From your response">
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

export function Paper1FeedbackView({ level, feedback }: { level: Level; feedback: Paper1FeedbackResponse }) {
  const marks = parseIbdpMarks(feedback.marks);
  const judged = feedback.model_used !== 'none';
  const { words, range } = feedback.measures;
  const order = ['A', 'B', 'C'] as const;
  const criteria = order.map((id) => feedback.criteria.find((c) => c.criterion === id)).filter((c): c is Paper1CriterionFeedback => !!c);
  return (
    <div className="flex flex-col gap-5" data-testid="paper1-feedback">
      {!judged && (
        <motion.section variants={enter} aria-labelledby="p1-not-judged" className="surface rounded-card p-5" data-testid="paper1-not-judged">
          <h3 id="p1-not-judged" className="text-title text-ink">{NOT_JUDGED_HEADING}</h3>
          <p className="mt-2 text-body-base text-ink">{NOT_JUDGED_COPY}</p>
        </motion.section>
      )}

      {judged && (
        <motion.section variants={enter} aria-labelledby="p1-task-fit" className="surface rounded-card p-5" data-testid="task-fit">
          <h3 id="p1-task-fit" className="text-title text-ink">How your text fits the task</h3>
          <ul className="mt-3 flex flex-col gap-3">
            {ASPECTS.map((a) => <TaskFitRow key={a.id} id={a.id} label={a.label} question={a.question} item={feedback.task_fit?.[a.id]} />)}
          </ul>
        </motion.section>
      )}

      {judged && feedback.context_note === true && (
        <motion.figure variants={enter} className="rounded-control border border-hairline-strong bg-track p-4" data-testid="context-note">
          <p className="text-body-s text-ink-muted" data-testid="context-note-lead">{CONTEXT_NOTE_LEAD}</p>
          <blockquote className="mt-2 text-body-base text-ink">{PAPER1_CONTEXT_NOTE.text}</blockquote>
          <figcaption className="mt-1 text-body-s text-ink-subtle">{CONTEXT_NOTE_CITE}</figcaption>
        </motion.figure>
      )}

      {judged && criteria.map((item) => <CriterionCard key={item.criterion} level={level} item={item} marks={marks} />)}

      {judged && <MarksTotal marks={marks} calibrated={parseMarksCalibrated(feedback.marks_calibrated)} />}

      <motion.section variants={enter} aria-labelledby="p1-length" className="surface rounded-card p-5" data-testid="paper1-length">
        <h3 id="p1-length" className="text-title text-ink">Length</h3>
        <p className="mt-2 text-body-base text-ink" data-testid="paper1-words">
          {words} {words === 1 ? 'word' : 'words'} · Guide range: {range.min}–{range.max} words
        </p>
        <p className="mt-2 text-body-s text-ink-muted" data-testid="paper1-scope-note">{feedback.scope_note}</p>
      </motion.section>

      {feedback.coaching && (
        <motion.section variants={enter} aria-label="Coaching" className="surface rounded-card p-5" data-testid="paper1-coaching">
          <h3 className="text-title text-ink">Coaching</h3>
          <p className="mt-2 text-body-base text-ink">{feedback.coaching}</p>
        </motion.section>
      )}
      <p className="text-body-s text-ink-subtle" data-testid="paper1-footer">{FEEDBACK_FOOTER}</p>
    </div>
  );
}
