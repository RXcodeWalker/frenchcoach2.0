import type { ReactNode } from 'react';
import { Mic, Quote, ClipboardList, Gauge, Volume2, LineChart, ArrowRight, Clock } from 'lucide-react';
import { Section } from '../../components/marketing/Section';
import { Reveal } from '../../components/marketing/Reveal';
import { SectionHeading } from './SectionHeading';
import { LIMITS_COPY } from './landingContent';

interface BenefitItem {
  icon: ReactNode;
  title: string;
  body: string;
}

const DAILY_SUPPORTING: BenefitItem[] = [
  {
    icon: <Mic size={18} />,
    title: 'A daily speaking habit',
    body: `In class you might get a couple of turns a lesson. Here you get ${LIMITS_COPY}, whenever suits you.`,
  },
  {
    icon: <Gauge size={18} />,
    title: 'Questions at your level',
    body: 'The next question is picked from how your answers are going, so it stays challenging without being impossible.',
  },
];

const EXAM_SUPPORTING: BenefitItem[] = [
  {
    icon: <Volume2 size={18} />,
    title: 'An examiner who talks back',
    body: 'In a mock exam the examiner asks each question out loud and waits for your answer, so the real thing feels familiar.',
  },
  {
    icon: <LineChart size={18} />,
    title: 'See yourself improve',
    body: 'Your scores and streak build up as you practise, so you can see the progress instead of guessing.',
  },
];

const EXAM_BREAKDOWN = [
  { badge: '10:00', title: 'Prep countdown', detail: 'Read your role-play card first' },
  { badge: 'Part 1', title: 'Role play', detail: '5 everyday tasks with the examiner' },
  { badge: 'Parts 2–3', title: '2 topic conversations', detail: 'Follow-up questions on two themes' },
];

function QuotedFeedbackMicroVisual() {
  return (
    <div
      aria-hidden="true"
      className="mk-surface rounded-2xl border mk-hairline p-4 sm:p-5 flex flex-col justify-between gap-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--mk-ink-faint)' }}>
          Quoted from your answer
        </span>
        <span
          className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
          style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
        >
          Fix this first
        </span>
      </div>
      <div className="space-y-2 text-sm leading-relaxed" lang="fr">
        <p style={{ color: 'var(--mk-ink-muted)' }}>
          « Le week-end dernier, <span className="mk-mark-bad line-through decoration-1">j’ai resté</span> à la maison. »
        </p>
        <p className="flex items-center gap-1.5 font-medium">
          <ArrowRight size={14} className="shrink-0" style={{ color: 'var(--mk-good)' }} />
          <span>
            « <span className="mk-mark-good">je suis resté</span> à la maison. »
          </span>
        </p>
      </div>
      <p className="text-xs pt-2.5 border-t mk-hairline" style={{ color: 'var(--mk-ink-faint)' }}>
        <span lang="fr">Rester</span> takes <span lang="fr">être</span> in the <span lang="fr">passé composé</span>.
      </p>
    </div>
  );
}

function ExamFormatMicroVisual() {
  return (
    <div
      aria-hidden="true"
      className="mk-surface rounded-2xl border mk-hairline p-4 sm:p-5 flex flex-col justify-between gap-2.5"
    >
      <div className="flex items-center justify-between gap-2 pb-1">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--mk-ink-faint)' }}>
          Paper 3 structure
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium" style={{ color: 'var(--mk-ink-muted)' }}>
          <Clock size={12} />
          Timed flow
        </span>
      </div>
      <ul className="space-y-2">
        {EXAM_BREAKDOWN.map((item) => (
          <li
            key={item.title}
            className="flex items-center gap-3 rounded-xl border mk-hairline px-3 py-2"
            style={{ background: 'var(--mk-card)' }}
          >
            <span
              className="text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-md shrink-0"
              style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
            >
              {item.badge}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold leading-snug">{item.title}</p>
              <p className="text-[11px] truncate" style={{ color: 'var(--mk-ink-muted)' }}>
                {item.detail}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SupportingCard({ item }: { item: BenefitItem }) {
  return (
    <div className="mk-card rounded-3xl p-6 h-full flex flex-col">
      <span aria-hidden="true" className="mk-icon-tile w-10 h-10 rounded-xl inline-flex items-center justify-center mb-5">
        {item.icon}
      </span>
      <h4 className="text-lg font-semibold mb-2">{item.title}</h4>
      <p className="text-[15px] leading-relaxed" style={{ color: 'var(--mk-ink-muted)' }}>
        {item.body}
      </p>
    </div>
  );
}

export function Benefits() {
  return (
    <Section id="why">
      <Reveal>
        <SectionHeading
          eyebrow="Why it works"
          title="Confidence comes from speaking. So you speak."
          intro="Most students know more French than they can say under pressure. The fix is practice out loud, with someone pointing out what to change."
        />
      </Reveal>

      <div className="space-y-12 md:space-y-14">
        {/* Pillar 1: Daily Practice & Coaching */}
        <div>
          <Reveal>
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 mb-5 border-b mk-hairline">
              <div className="flex items-baseline gap-3">
                <span className="mk-eyebrow tabular-nums">01</span>
                <h3 className="font-display text-xl md:text-2xl">Daily Practice &amp; Coaching</h3>
              </div>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--mk-ink-faint)' }}>
                Short, spoken turns with targeted fixes
              </p>
            </div>
          </Reveal>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
            <li className="md:col-span-2">
              <Reveal>
                <div className="mk-card rounded-3xl p-6 md:p-7 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-6 lg:gap-8 items-center">
                  <div>
                    <span
                      aria-hidden="true"
                      className="mk-icon-tile w-10 h-10 rounded-xl inline-flex items-center justify-center mb-5"
                    >
                      <Quote size={18} />
                    </span>
                    <h4 className="text-xl font-semibold mb-2.5">Feedback on what you actually said</h4>
                    <p className="text-[15px] leading-relaxed" style={{ color: 'var(--mk-ink-muted)' }}>
                      Every correction quotes your own words, so you know exactly which bit to change. Nothing vague,
                      nothing made up.
                    </p>
                  </div>
                  <QuotedFeedbackMicroVisual />
                </div>
              </Reveal>
            </li>

            {DAILY_SUPPORTING.map((item, i) => (
              <li key={item.title} className="h-full">
                <Reveal delayMs={(i + 1) * 70} className="h-full">
                  <SupportingCard item={item} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        {/* Pillar 2: Real Exam Readiness */}
        <div>
          <Reveal>
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 mb-5 border-b mk-hairline">
              <div className="flex items-baseline gap-3">
                <span className="mk-eyebrow tabular-nums">02</span>
                <h3 className="font-display text-xl md:text-2xl">Real Exam Readiness</h3>
              </div>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--mk-ink-faint)' }}>
                Built around Paper 3 timing and criteria
              </p>
            </div>
          </Reveal>

          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
            <li className="md:col-span-2">
              <Reveal>
                <div className="mk-card rounded-3xl p-6 md:p-7 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-6 lg:gap-8 items-center">
                  <div>
                    <span
                      aria-hidden="true"
                      className="mk-icon-tile w-10 h-10 rounded-xl inline-flex items-center justify-center mb-5"
                    >
                      <ClipboardList size={18} />
                    </span>
                    <h4 className="text-xl font-semibold mb-2.5">The real exam format</h4>
                    <p className="text-[15px] leading-relaxed" style={{ color: 'var(--mk-ink-muted)' }}>
                      Mock exams follow Paper 3: a role play and two topic conversations, with a 10-minute prep countdown
                      first.
                    </p>
                  </div>
                  <ExamFormatMicroVisual />
                </div>
              </Reveal>
            </li>

            {EXAM_SUPPORTING.map((item, i) => (
              <li key={item.title} className="h-full">
                <Reveal delayMs={(i + 1) * 70} className="h-full">
                  <SupportingCard item={item} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
