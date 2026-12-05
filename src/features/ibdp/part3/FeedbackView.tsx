/**
 * The Part 3 practice feedback (ibdp §8, ADR 0020). Per criterion it shows the criterion's own question,
 * then the sourced band descriptor the discussion best matched, quoted verbatim — never the band's
 * mark range, its index, or a grade. Practice marks ("N / max" per criterion + a total, labelled as an
 * estimate) render only when the response carries well-formed `marks` (owner decision 2026-12-05); null = no numbers.
 * The learner's evidence quotes are their own words.
 */
import { motion } from 'framer-motion';
import { ORAL_CRITERIA, bandByKey, type Level } from '../../../domain/ibdp';
import { enter } from '../../../components/motion/variants';
import { parseIbdpMarks, parseMarksCalibrated, type IbdpMarks, type OralCriterionFeedback, type OralCulturalLink, type OralFeedbackResponse } from '../ibdpApi';
import { CriterionMark, MarksTotal } from '../MarksView';

export const INSUFFICIENT_COPY = 'Not enough of your French to judge this criterion this time.';
export const DESCRIPTOR_INTRO = 'Your discussion best matched this description:';
export const BELOW_FIRST_COPY = 'Your discussion did not reach the first description for this criterion yet.';
export const BELOW_FIRST_PRESENTATION_COPY = 'Your presentation did not reach the first description for this criterion yet.';
export const PRONUNCIATION_NOTE = 'Pronunciation and intonation are part of this description but can’t be judged from a transcript.';
export const PRESENTATION_INTRO = 'Your presentation best matched this description:';
export const CULTURAL_LINK_HEADING = 'Your link to the francophone world';
export const NO_CULTURAL_LINK_COPY =
  'The IB guide says students who do not make clear links to the target culture(s) will not score full marks for the presentation criterion. This time we could not find a clear link to a francophone culture in your words. Next time, add one concrete link: a place, a custom or a way of life from the French-speaking world that your image brings to mind.';
export const FEEDBACK_FOOTER = 'Practice feedback, not an IB mark. Not affiliated with or endorsed by the International Baccalaureate.';

function CriterionCard({ level, item, spoken, marks }: { level: Level; item: OralCriterionFeedback; spoken: string; marks: IbdpMarks | null }) {
  const fallback = ORAL_CRITERIA[level].find((c) => c.id === item.criterion);
  // Only a band of THIS drill's own table counts: oral component, this level, this criterion.
  const found = item.status === 'banded' && item.band_key ? bandByKey(item.band_key) : null;
  const hit = found && item.band_key?.startsWith(`oral.${level}.`) && found.criterion.id === item.criterion ? found : null;
  const criterion = hit?.criterion ?? fallback;
  return (
    <motion.section variants={enter} aria-labelledby={`crit-${item.criterion}`} className="surface rounded-card p-5" data-testid={`criterion-${item.criterion}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 id={`crit-${item.criterion}`} className="text-title text-ink">{criterion?.name ?? item.criterion}</h3>
        <CriterionMark id={item.criterion} marks={marks} />
      </div>
      {criterion && <p className="mt-1 text-body-s text-ink-muted">{criterion.question}</p>}
      {item.part_scope && <p className="mt-1 text-label text-ink-subtle" data-testid={`scope-${item.criterion}`}>{item.part_scope}</p>}

      {hit ? (
        hit.bandIndex === 0 ? (
          <p className="mt-3 text-body-base text-ink">{item.criterion === 'B1' ? BELOW_FIRST_PRESENTATION_COPY : BELOW_FIRST_COPY}</p>
        ) : (
          <div className="mt-3">
            <p className="text-label text-ink-muted">{item.criterion === 'B1' ? PRESENTATION_INTRO : DESCRIPTOR_INTRO}</p>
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
        <ul className="mt-4 flex flex-col gap-3" aria-label={`From your ${spoken}`}>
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

/** The cultural-link note (SL simulator, guide p.44): the learner's own words when there, the sourced rule in plain words when not. */
function CulturalLinkCard({ link }: { link: OralCulturalLink }) {
  return (
    <motion.section variants={enter} aria-labelledby="cultural-link-heading" className="surface rounded-card p-5" data-testid="cultural-link">
      <h3 id="cultural-link-heading" className="text-title text-ink">{CULTURAL_LINK_HEADING}</h3>
      {link.present && link.quote ? (
        <q lang="fr" className="mt-2 block rounded-control surface-recessed p-3 text-body-base text-ink" data-testid="cultural-link-quote">{link.quote}</q>
      ) : (
        <p className="mt-2 text-body-base text-ink" data-testid="cultural-link-absent">{NO_CULTURAL_LINK_COPY}</p>
      )}
    </motion.section>
  );
}

/** `full`: the simulator's response (set by the simulator; otherwise read from the response carrying `cultural_link`, null at HL). */
export function FeedbackView({ level, feedback, full: fullProp }: { level: Level; feedback: OralFeedbackResponse; full?: boolean }) {
  const marks = parseIbdpMarks(feedback.marks);
  // A `full` response carries each criterion's `part_scope`; `cultural_link` (guide p.44) only at SL — at HL it is null and no card is shown.
  const full = fullProp ?? feedback.cultural_link !== undefined;
  const b1Banded = feedback.criteria.some((c) => c.criterion === 'B1' && c.status === 'banded');
  return (
    <div className="flex flex-col gap-5" data-testid={full ? 'oral-feedback' : 'part3-feedback'}>
      <motion.p variants={enter} role="note" className="rounded-control border border-hairline-strong bg-track p-3 text-body-s text-ink" data-testid="part3-scope-note">
        {feedback.scope_note}
      </motion.p>
      {feedback.criteria.map((item) => <CriterionCard key={item.criterion} level={level} item={item} spoken={full ? 'oral' : 'discussion'} marks={marks} />)}
      <MarksTotal marks={marks} calibrated={parseMarksCalibrated(feedback.marks_calibrated)} />
      {full && level === 'SL' && feedback.cultural_link && (b1Banded || feedback.cultural_link.present) && <CulturalLinkCard link={feedback.cultural_link} />}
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
