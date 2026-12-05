import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { REVISION_PLAN_SEO } from '../../config/publicGuideSeo';
import {
  GRAMMAR_HUB_PATH,
  IGCSE_PATH,
  LISTENING_HUB_PATH,
  MARKING_PATH,
  MISTAKES_PATH,
  PRONUNCIATION_HUB_PATH,
  REVISION_PLAN_PATH,
  ROLEPLAY_HUB_PATH,
  TOPICS_HUB_PATH,
} from '../../data/seo/pathConstants';
import { AREA_NAMES } from '../../data/seo/syllabus';
import {
  DAILY_15_MIN_ROUTINE,
  EIGHT_WEEK_PLAN,
  FOUR_WEEK_PLAN,
  HUB_LINK_META,
  MEDIA_GUIDE,
  type MediaResource,
  type PlanHubKey,
  type RevisionWeek,
} from '../../data/seo/revisionPlan';
import type { TopicArea } from '../../data/exam/bank/types';
import { Eyebrow, Fr, LinkCard, PracticePanel } from './parts';
import { FAINT, MUTED } from './styles';

const HUB_PATHS: Readonly<Record<PlanHubKey, string>> = {
  topics: TOPICS_HUB_PATH,
  rolePlay: ROLEPLAY_HUB_PATH,
  grammar: GRAMMAR_HUB_PATH,
  listening: LISTENING_HUB_PATH,
  pronunciation: PRONUNCIATION_HUB_PATH,
  marking: MARKING_PATH,
  mistakes: MISTAKES_PATH,
};

const SYLLABUS_AREAS: readonly TopicArea[] = ['A', 'B', 'C', 'D', 'E'];

function formatAreas(areas: readonly TopicArea[]): string {
  return areas.map((a) => `Area ${a} (${AREA_NAMES[a]})`).join(' · ');
}

function WeekCard({ week }: { week: RevisionWeek }) {
  return (
    <article className="rounded-2xl border mk-hairline p-6" style={{ background: 'var(--mk-surface)' }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
        <h3 className="font-display text-xl">
          Week {week.week}: {week.title}
        </h3>
        <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
          {week.sessions.length} focused sessions
        </span>
      </div>
      <p className="text-xs mb-3" style={FAINT}>
        Syllabus focus: {formatAreas(week.areas)}
      </p>
      <p className="text-base leading-relaxed mb-5" style={MUTED}>
        <strong style={{ color: 'var(--mk-ink)' }}>Weekly goal:</strong> {week.goal}
      </p>

      <ol className="space-y-3 mb-5">
        {week.sessions.map((session) => (
          <li key={session.sessionNumber} className="rounded-xl border mk-hairline p-4">
            <p className="text-sm font-semibold">
              Session {session.sessionNumber}: {session.title}
            </p>
            <p className="text-xs mt-0.5 mb-2" style={FAINT}>
              {session.focus}
            </p>
            <p className="text-sm leading-relaxed" style={MUTED}>
              {session.task}
            </p>
            <p className="text-xs mt-2.5 flex flex-wrap gap-x-4 gap-y-1" style={MUTED}>
              <span className="font-semibold" style={FAINT}>
                Practise here:
              </span>
              {session.hubs.map((hubKey) => (
                <a key={hubKey} href={HUB_PATHS[hubKey]} className="mk-link">
                  {HUB_LINK_META[hubKey].label}
                </a>
              ))}
            </p>
          </li>
        ))}
      </ol>

      <div
        className="rounded-xl border p-4 text-sm leading-relaxed"
        style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
      >
        <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
          Daily 15-minute task (Week {week.week})
        </p>
        <p style={MUTED}>{week.daily15Min}</p>
      </div>
    </article>
  );
}

function MediaCard({ item }: { item: MediaResource }) {
  return (
    <article className="rounded-2xl border mk-hairline p-5 flex flex-col" style={{ background: 'var(--mk-surface)' }}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="mk-chip rounded-full px-2.5 py-0.5 text-xs font-semibold">{item.format}</span>
        <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
          CEFR {item.level}
        </span>
      </div>
      <h3 className="font-display text-lg mb-1">{item.title}</h3>
      <p className="text-xs mb-3" style={FAINT}>
        {formatAreas(item.areas)}
      </p>
      <p className="text-sm leading-relaxed mb-2.5" style={MUTED}>
        {item.whyItHelpsSpeaking}
      </p>
      <p className="text-sm leading-relaxed mb-4" style={MUTED}>
        <strong style={{ color: 'var(--mk-ink)' }}>Speaking habit:</strong> {item.howToUseIt}
      </p>
      <div className="mt-auto pt-3 border-t mk-hairline">
        <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={FAINT}>
          4 phrases to listen out for
        </p>
        <dl className="space-y-1.5 text-sm">
          {item.phrases.map((phrase) => (
            <div key={phrase.fr} className="flex flex-wrap justify-between gap-x-3 gap-y-0.5">
              <dt>
                <Fr className="font-semibold">{phrase.fr}</Fr>
              </dt>
              <dd style={MUTED}>{phrase.en}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}

export function RevisionPlan() {
  return (
    <MarketingLayout
      route={REVISION_PLAN_PATH}
      seo={REVISION_PLAN_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'IGCSE French Speaking Exam', href: IGCSE_PATH },
        { label: 'Revision plans & media guide' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>IGCSE French speaking · 0520</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            IGCSE French Speaking Revision Plans &amp; Media Guide
          </h1>
          <p className="text-lg leading-relaxed mb-4" style={MUTED}>
            Two realistic speaking schedules—a 4-week intensive sprint and an 8-week steady build—paired with 15-minute
            daily speaking habits and a curated A2–B1 French media guide mapped across Syllabus Areas A to E.
          </p>
          <p className="text-base leading-relaxed mb-6" style={MUTED}>
            Paper 3 tests a 2-minute role play and two 4-minute topic conversations after 10 minutes of preparation with
            no notes. Short, regular speaking out loud builds fluency far better than silent reading. For the exam
            rules and mark breakdown, see the{' '}
            <a href={IGCSE_PATH} className="mk-link">
              IGCSE French speaking exam guide
            </a>
            .
          </p>
          <nav aria-label="On this page" className="flex flex-wrap gap-2">
            <a href="#daily-routine" className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-sm mk-link">
              15-min daily habit
            </a>
            <a href="#four-week-plan" className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-sm mk-link">
              4-week intensive plan
            </a>
            <a href="#eight-week-plan" className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-sm mk-link">
              8-week steady plan
            </a>
            <a href="#media-guide" className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-sm mk-link">
              A2–B1 French media guide
            </a>
          </nav>
        </header>

        <section id="daily-routine">
          <h2 className="font-display text-2xl mb-3">The 15-minute daily speaking routine</h2>
          <p className="text-base leading-relaxed mb-5" style={MUTED}>
            Whether you choose the 4-week or 8-week schedule, fifteen focused minutes a day keeps French active in your
            ear and voice between longer sessions.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {DAILY_15_MIN_ROUTINE.map((step) => (
              <div
                key={step.minutes}
                className="rounded-xl border mk-hairline p-4"
                style={{ background: 'var(--mk-surface)' }}
              >
                <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
                  {step.minutes}
                </p>
                <h3 className="text-base font-semibold mb-1.5">{step.title}</h3>
                <p className="text-sm leading-relaxed" style={MUTED}>
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="four-week-plan">
          <h2 className="font-display text-2xl mb-3">4-Week Intensive Plan (3 sessions per week)</h2>
          <p className="text-base leading-relaxed mb-6" style={MUTED}>
            Built for the final month before Paper 3: three 25–30 minute sessions each week plus a 15-minute daily task
            to cover the role play, all five syllabus areas, three time frames, and two timed simulations.
          </p>
          <div className="space-y-6">
            {FOUR_WEEK_PLAN.map((week) => (
              <WeekCard key={week.week} week={week} />
            ))}
          </div>
        </section>

        <section id="eight-week-plan">
          <h2 className="font-display text-2xl mb-3">8-Week Steady Plan (2–3 sessions per week)</h2>
          <p className="text-base leading-relaxed mb-6" style={MUTED}>
            Built for a calm two-month runway: each week isolates one syllabus area alongside a specific grammar or
            listening skill so every structure has time to settle before mock week.
          </p>
          <div className="space-y-6">
            {EIGHT_WEEK_PLAN.map((week) => (
              <WeekCard key={week.week} week={week} />
            ))}
          </div>
        </section>

        <section id="media-guide">
          <h2 className="font-display text-2xl mb-3">Curated A2–B1 French Media Guide (Areas A–E)</h2>
          <p className="text-base leading-relaxed mb-4" style={MUTED}>
            Hearing real French voices at A2–B1 speed trains you to catch question time frames and borrow natural
            phrases. Every resource below is mapped to Cambridge 0520 Syllabus Areas A–E: Topic Conversation 1 draws
            from Areas A and B, while Topic Conversation 2 draws from Areas C, D, and E.
          </p>
          <div className="rounded-xl border mk-hairline p-4 mb-6" style={{ background: 'var(--mk-surface)' }}>
            <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={FAINT}>
              IGCSE 0520 Syllabus Areas
            </p>
            <ul className="grid gap-1.5 sm:grid-cols-2 text-sm" style={MUTED}>
              {SYLLABUS_AREAS.map((area) => (
                <li key={area}>
                  <strong style={{ color: 'var(--mk-ink)' }}>Area {area}:</strong> {AREA_NAMES[area]}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {MEDIA_GUIDE.map((item) => (
              <MediaCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        <section id="practice-hubs">
          <h2 className="font-display text-2xl mb-4">Practice hubs to pair with your plan</h2>
          <p className="text-base leading-relaxed mb-5" style={MUTED}>
            Every session above links into these reference and practice hubs so you can move straight from reading a
            model to speaking aloud.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <LinkCard
              href={TOPICS_HUB_PATH}
              title="Topics and model answers"
              sub="16 topics across Areas A–E with present, opinion, past, and future answers"
            />
            <LinkCard
              href={ROLEPLAY_HUB_PATH}
              title="Role-play examples"
              sub="6 practice scenarios showing short, complete replies"
            />
            <LinkCard
              href={GRAMMAR_HUB_PATH}
              title="French grammar reference"
              sub="Tenses, agreement, si-clauses, and pronouns for A2–B1 speaking"
            />
            <LinkCard
              href={LISTENING_HUB_PATH}
              title="Listening practice"
              sub="Graded audio dialogues to sharpen question comprehension"
            />
            <LinkCard
              href={PRONUNCIATION_HUB_PATH}
              title="French pronunciation guide"
              sub="Vowels, liaisons, and silent endings so agreements are heard"
            />
            <LinkCard
              href={MARKING_PATH}
              title="How the exam is marked"
              sub="Role play, Communication, and Quality of Language explained"
            />
            <LinkCard
              href={MISTAKES_PATH}
              title="Common mistakes"
              sub="Four frequent slips and how to fix them"
            />
            <LinkCard
              href={IGCSE_PATH}
              title="IGCSE French speaking exam guide"
              sub="Full Paper 3 structure, timings, and rules"
            />
          </div>
        </section>

        <PracticePanel
          heading="Put Week 1 into practice out loud"
          body="Choose a topic or role play, record your answer without notes and get clear feedback on tenses, reasons and accuracy. Free to start, no card needed."
          button="Start practising free"
          cta="igcse_page_start"
        />
      </div>
    </MarketingLayout>
  );
}
