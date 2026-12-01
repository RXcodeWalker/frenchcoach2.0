import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { TopContextBar } from '../../components/TopContextBar';
import { Segmented } from '../../components/ui/Segmented';
import { useShowNavRail } from '../../components/layout/shellChrome';
import { enter, enterReduced } from '../../components/motion/variants';
import { track } from '../../services/telemetry/telemetryService';
import { daysUntil, examLocalDay, examPhase } from '../../services/coach/coachBrain';
import { getActiveGoal, getCoachProfile, setExamDate, updateCoachProfile } from '../../services/coach/coachProfileService';
import { invalidateDailyPlan } from '../../services/coach/coachStorage';
import {
  SOURCES_NOTE,
  SYLLABUS_CYCLES,
  cycleForYear,
  yearOfDay,
  type SyllabusCycle,
} from '../../features/examHub/hubContent';
import { HubSection } from './HubBits';
import { HubCountdown } from './HubCountdown';
import { HubSyllabus } from './HubSyllabus';
import { HubDay } from './HubDay';
import { HubRules } from './HubRules';
import { HubChecklist } from './HubChecklist';

const JUMPS = [
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'day', label: 'The day' },
  { id: 'rules', label: 'Rules' },
  { id: 'checklist', label: 'Checklist' },
] as const;

/**
 * The Exam Hub (`/exam/hub`), opened from the exam chooser: everything about
 * Cambridge IGCSE French 0520 in one place — a countdown to the learner's own
 * exam date, a syllabus explorer, what happens on the day, the rules, and a
 * checklist. It teaches the exam, it never marks anything, and its Cambridge
 * numbers come from the scorer's rubric and `features/examHub/hubContent.ts`
 * (each sourced to a syllabus or Teacher/Examiner Notes page).
 *
 * The syllabus cycle follows the learner's exam year (2028 changes the notes
 * rule and two papers), and they can flip it by hand. The only things it
 * writes are the exam date (the same coach-profile field Onboarding writes) and
 * the learner's own checklist ticks.
 */
export function ExamHub() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const item = reduced ? enterReduced : enter;

  // A reading page, like the chooser it opens from: the side rail stays.
  useShowNavRail(true);

  const [examDate, setExamDateState] = useState<string>(() => getCoachProfile().examDate ?? '');
  const examDay = examLocalDay(examDate || null);
  const daysLeft = daysUntil(examDate || null, Date.now());
  const year = yearOfDay(examDay);
  const derivedCycle = cycleForYear(year);
  const [picked, setPicked] = useState<SyllabusCycle | null>(null);
  const cycle = picked ?? derivedCycle;

  // Re-read the goal whenever the date changes: saving a date can also change the goal.
  const planned = useMemo(() => {
    const goal = getActiveGoal(getCoachProfile());
    return examPhase(goal?.type ?? null, 0) !== 'no_exam';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examDate]);

  useEffect(() => {
    track({ name: 'exam_hub_opened', props: { has_date: Boolean(getCoachProfile().examDate), cycle } });
    // The first cycle shown is what the learner arrived on; flipping it by hand isn't a new visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveDate = (day: string) => {
    setExamDate(day);
    invalidateDailyPlan();
    setExamDateState(day);
    setPicked(null);
  };
  const clearDate = () => {
    updateCoachProfile({ examDate: undefined });
    invalidateDailyPlan();
    setExamDateState('');
    setPicked(null);
  };

  const jump = (id: string) => {
    document.getElementById(`hub-${id}`)?.scrollIntoView?.({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <>
      <TopContextBar title="Exam Hub" subtitle="Exam · Cambridge IGCSE French" showBack onBack={() => navigate('/exam')} backLabel="Back to Exam" />
      <PageShell maxWidth="home" gap={24}>
        <motion.div variants={item} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-eyebrow uppercase text-ink-subtle">Cambridge IGCSE French 0520</span>
            <h1 className="exam-serif text-title text-ink">Everything about the exam, in one place</h1>
            <p className="text-body-l text-ink-muted [text-wrap:pretty]">
              The syllabus, the day, Cambridge’s rules and a checklist, all checked against the official documents.
            </p>
          </div>
          <nav aria-label="Jump to a section" className="flex flex-wrap gap-2">
            {JUMPS.map((j) => (
              <button
                key={j.id}
                type="button"
                onClick={() => jump(j.id)}
                data-testid={`hub-jump-${j.id}`}
                className="rounded-pill border border-hairline bg-surface px-3 py-1.5 text-label text-ink-muted transition-colors duration-state ease-smooth hover:border-hairline-strong hover:text-ink"
              >
                {j.label}
              </button>
            ))}
          </nav>
        </motion.div>

        <motion.div variants={item}>
          <HubCountdown
            examDay={examDay}
            daysLeft={daysLeft}
            planned={planned}
            cycle={cycle}
            year={year}
            onSave={saveDate}
            onClear={clearDate}
          />
        </motion.div>

        <motion.div variants={item} className="flex flex-col gap-2" data-testid="hub-cycle">
          <span className="text-eyebrow uppercase text-ink-subtle">Syllabus shown</span>
          <Segmented<SyllabusCycle>
            label="Syllabus cycle"
            height={36}
            value={cycle}
            onChange={setPicked}
            options={SYLLABUS_CYCLES.map((c) => ({ id: c.id, label: c.label }))}
            testIdPrefix="hub-cycle"
          />
          <p className="text-body-s text-ink-muted [text-wrap:pretty]">
            Use the syllabus for the year you sit the exam: {SYLLABUS_CYCLES.find((c) => c.id === cycle)?.years}.
            {cycle === '2025-2027'
              ? ' From 2028 you may make notes in preparation and Papers 2 and 4 are marked out of 40.'
              : ' The speaking test itself is the same: 10 minutes, 40 marks.'}
          </p>
        </motion.div>

        <motion.div variants={item}>
          <HubSection id="syllabus" eyebrow="Syllabus explorer" title="What the exam covers" intro="The four papers, the topics, the language and the speaking objectives, straight from the Cambridge syllabus.">
            <HubSyllabus cycle={cycle} />
          </HubSection>
        </motion.div>

        <motion.div variants={item}>
          <HubSection id="day" eyebrow="What happens on the day" title="Your speaking test, step by step" intro="From the preparation room to your last answer, in the order it happens.">
            <HubDay cycle={cycle} />
          </HubSection>
        </motion.div>

        <motion.div variants={item}>
          <HubSection id="rules" eyebrow="The rules" title="What Cambridge sets, and what it means for you" intro="Nothing here is a trick: it is the same for every candidate in every school.">
            <HubRules cycle={cycle} />
          </HubSection>
        </motion.div>

        <motion.div variants={item}>
          <HubSection id="checklist" eyebrow="Checklist" title="Be ready, step by step" intro="Tick items off as you go. The ones the app can see, like finishing a drill, tick themselves.">
            <HubChecklist cycle={cycle} examDate={examDate} />
          </HubSection>
        </motion.div>

        <motion.p variants={item} className="border-t border-hairline pt-4 text-body-s text-ink-subtle [text-wrap:pretty]" data-testid="hub-sources">
          {SOURCES_NOTE}
        </motion.p>
      </PageShell>
    </>
  );
}
