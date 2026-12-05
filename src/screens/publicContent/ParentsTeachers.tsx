import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { PARENTS_TEACHERS_SEO } from '../../config/publicGuideSeo';
import { SUB_TOPICS_BY_AREA, type TopicArea } from '../../data/exam/bank/types';
import {
  IGCSE_PATH,
  MARKING_PATH,
  MISTAKES_PATH,
  PARENTS_TEACHERS_PATH,
  ROLEPLAY_HUB_PATH,
  TOPICS_HUB_PATH,
} from '../../data/seo/pathConstants';
import { AREA_NAMES } from '../../data/seo/syllabus';
import {
  CLASSROOM_LOGISTICS_TIPS,
  COVERAGE_TRACKER_TIPS,
  EXAM_DAY_CALMERS,
  HOME_DRILLS,
  HOME_TEN_MIN_ROUTINE,
  MOCK_TIMELINE,
  PARENT_GROUND_RULES,
  PEER_CHECKLIST,
  type ParentHomeDrill,
} from '../../data/seo/parentsTeachers';
import { Eyebrow, Fr, LinkCard, PracticePanel } from './parts';
import { FAINT, MUTED } from './styles';

const CONVERSATION_ONE_AREAS: readonly TopicArea[] = ['A', 'B'];
const CONVERSATION_TWO_AREAS: readonly TopicArea[] = ['C', 'D', 'E'];

function DrillCard({ drill }: { drill: ParentHomeDrill }) {
  return (
    <article className="rounded-2xl border mk-hairline p-6" style={{ background: 'var(--mk-surface)' }}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
          Drill {drill.number} · {drill.kind}
        </span>
        <span className="mk-chip rounded-full px-2.5 py-0.5 text-xs">{drill.targetDuration}</span>
      </div>
      <p className="text-base font-semibold mb-1">{drill.title}</p>
      <p className="text-xs mb-4" style={FAINT}>
        {drill.areaLabel}
      </p>

      <div className="rounded-xl border mk-hairline p-4 mb-4">
        <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={FAINT}>
          Read aloud in English
        </p>
        <p className="text-base leading-relaxed">“{drill.englishPrompt}”</p>
      </div>

      <div className="mb-4">
        <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={FAINT}>
          What to listen for (even without speaking French)
        </p>
        <ul className="space-y-2.5">
          {drill.listenFor.map((cue) => (
            <li key={cue.check} className="text-sm leading-relaxed" style={MUTED}>
              <strong style={{ color: 'var(--mk-ink)' }}>{cue.check}:</strong> listen for{' '}
              {cue.frenchSignals.map((sig, idx) => (
                <span key={sig}>
                  {idx > 0 && ', '}
                  <Fr className="font-semibold" style={{ color: 'var(--mk-ink)' }}>
                    « {sig} »
                  </Fr>
                </span>
              ))}
              . {cue.explanation}
            </li>
          ))}
        </ul>
      </div>

      <div
        className="rounded-xl border p-4 text-sm"
        style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
      >
        <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
          Sample complete answer to compare against
        </p>
        <Fr as="p" className="text-base leading-relaxed font-semibold mb-1">
          {drill.sampleFr}
        </Fr>
        <p className="leading-relaxed" style={MUTED}>
          {drill.sampleEn}
        </p>
      </div>
    </article>
  );
}

function AreaPoolCard({
  title,
  sub,
  areas,
}: {
  title: string;
  sub: string;
  areas: readonly TopicArea[];
}) {
  return (
    <div className="rounded-2xl border mk-hairline p-5" style={{ background: 'var(--mk-surface)' }}>
      <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
        {sub}
      </p>
      <p className="font-display text-lg mb-4">{title}</p>
      <div className="space-y-4">
        {areas.map((area) => (
          <div key={area} className="border-t mk-hairline pt-3 first:border-t-0 first:pt-0">
            <p className="text-sm font-semibold mb-1.5">
              Area {area}: {AREA_NAMES[area]}
            </p>
            <ul className="list-disc pl-5 space-y-1 text-sm" style={MUTED}>
              {SUB_TOPICS_BY_AREA[area].map((subTopic) => (
                <li key={subTopic}>{subTopic}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ParentsTeachers() {
  return (
    <MarketingLayout
      route={PARENTS_TEACHERS_PATH}
      seo={PARENTS_TEACHERS_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'IGCSE French Speaking Exam', href: IGCSE_PATH },
        { label: 'For parents & teachers' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>IGCSE French speaking · 0520</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            For Parents &amp; Teachers: Supporting IGCSE French Speaking
          </h1>
          <p className="text-lg leading-relaxed mb-4" style={MUTED}>
            Practical ways to support Paper 3 Speaking without stress: a 10-minute home routine and six English-prompted
            drills for parents who speak no French, followed by mock-exam logistics, a pair peer-assessment checklist,
            and an Area A–E coverage tracker for teachers.
          </p>
          <p className="text-base leading-relaxed mb-6" style={MUTED}>
            For the full 40-mark breakdown and how Paper 3 is structured, see{' '}
            <a href={MARKING_PATH} className="mk-link">
              how the exam is marked
            </a>{' '}
            and the{' '}
            <a href={IGCSE_PATH} className="mk-link">
              IGCSE French speaking exam guide
            </a>
            .
          </p>
          <nav aria-label="On this page" className="flex flex-wrap gap-2">
            <a href="#for-parents" className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-sm mk-link">
              Part 1: For parents
            </a>
            <a href="#home-drills" className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-sm mk-link">
              6 English-prompted drills
            </a>
            <a href="#for-teachers" className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-sm mk-link">
              Part 2: For teachers
            </a>
            <a href="#peer-checklist" className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-sm mk-link">
              Peer checklist
            </a>
            <a href="#coverage-tracker" className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-sm mk-link">
              Area A–E tracker
            </a>
          </nav>
        </header>

        <section id="for-parents" className="space-y-10">
          <div>
            <Eyebrow>Part 1 · Home support</Eyebrow>
            <h2 className="font-display text-3xl mb-3">For parents (even if you do not speak French)</h2>
            <p className="text-base leading-relaxed mb-5" style={MUTED}>
              Many parents step back from speaking practice because they cannot correct French grammar. In reality,
              two of the biggest gains in Paper 3—giving full answers with reasons and switching into past or future
              tenses—are easy for any listener to spot using simple audio cues.
            </p>
            <ul className="space-y-3">
              {PARENT_GROUND_RULES.map((rule) => (
                <li
                  key={rule}
                  className="text-base leading-relaxed pl-4 border-l-2"
                  style={{ borderColor: 'var(--mk-accent)', ...MUTED }}
                >
                  {rule}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-2xl mb-3">A realistic 10-minute home practice routine</h3>
            <p className="text-base leading-relaxed mb-5" style={MUTED}>
              Three short sessions a week keep spoken French comfortable without turning evenings into a lecture.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {HOME_TEN_MIN_ROUTINE.map((step) => (
                <div
                  key={step.minutes}
                  className="rounded-xl border mk-hairline p-4"
                  style={{ background: 'var(--mk-surface)' }}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
                    {step.minutes}
                  </p>
                  <p className="text-base font-semibold mb-1">{step.title}</p>
                  <p className="text-sm leading-relaxed" style={MUTED}>
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div id="home-drills">
            <h3 className="font-display text-2xl mb-3">
              6 English-prompted drills (with French cues to listen for)
            </h3>
            <p className="text-base leading-relaxed mb-6" style={MUTED}>
              Read the English prompt aloud, let your child reply in French without notes, and check whether you heard
              the French signal phrases listed underneath. Then let them compare with the sample answer.
            </p>
            <div className="space-y-6">
              {HOME_DRILLS.map((drill) => (
                <DrillCard key={drill.id} drill={drill} />
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display text-2xl mb-3">Common stress-reducers before exam day</h3>
            <p className="text-base leading-relaxed mb-5" style={MUTED}>
              Speaking tests feel intense largely because students imagine silence means failure. Knowing how Paper 3
              actually runs lowers nerves immediately.
            </p>
            <ul className="space-y-3">
              {EXAM_DAY_CALMERS.map((calmer) => (
                <li
                  key={calmer.title}
                  className="rounded-xl border mk-hairline p-4"
                  style={{ background: 'var(--mk-surface)' }}
                >
                  <p className="text-base font-semibold mb-1">{calmer.title}</p>
                  <p className="text-sm leading-relaxed" style={MUTED}>
                    {calmer.detail}
                  </p>
                  {calmer.phraseFr && (
                    <p className="text-sm mt-2">
                      <Fr className="font-semibold">« {calmer.phraseFr} »</Fr>
                      {calmer.phraseEn && <span style={MUTED}> — {calmer.phraseEn}</span>}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="for-teachers" className="space-y-10 pt-4 border-t mk-hairline">
          <div>
            <Eyebrow>Part 2 · Classroom &amp; mock exam pack</Eyebrow>
            <h2 className="font-display text-3xl mb-3">For teachers: running Paper 3 mocks and pair work</h2>
            <p className="text-base leading-relaxed" style={MUTED}>
              The timings and structure below mirror Cambridge IGCSE French (0520) Paper 3 Speaking so students
              experience realistic pacing before exam week.
            </p>
          </div>

          <div>
            <h3 className="font-display text-2xl mb-3">Logistics for running a realistic Paper 3 mock</h3>
            <p className="text-base leading-relaxed mb-5" style={MUTED}>
              Allow roughly 20 minutes per student end-to-end (10 minutes preparation plus ~10 minutes speaking), or run
              a rolling carousel so the preparation clock overlaps with the previous candidate’s test.
            </p>
            <div className="rounded-xl border mk-hairline overflow-hidden mb-6">
              {MOCK_TIMELINE.map((stage) => (
                <div
                  key={stage.step}
                  className="p-4 border-b mk-hairline last:border-b-0 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-5"
                >
                  <div className="sm:w-52 shrink-0">
                    <p className="text-base font-semibold">{stage.step}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--mk-accent)' }}>
                      {stage.duration} · {stage.marks}
                    </p>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm leading-relaxed" style={MUTED}>
                      {stage.setup}
                    </p>
                    {stage.exampleFr && (
                      <p className="text-sm mt-1.5">
                        <Fr className="font-semibold">« {stage.exampleFr} »</Fr>
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <ul className="list-disc pl-5 space-y-2 text-base leading-relaxed" style={MUTED}>
              {CLASSROOM_LOGISTICS_TIPS.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>

          <div id="peer-checklist">
            <h3 className="font-display text-2xl mb-3">Peer-assessment checklist for student pairs</h3>
            <p className="text-base leading-relaxed mb-5" style={MUTED}>
              When running mock carousels in class, pair students up: Partner A acts as examiner for one role play or
              four topic questions while Partner B speaks, then Partner A ticks these five observable checks before
              swapping roles.
            </p>
            <div className="rounded-2xl border mk-hairline p-5 space-y-4" style={{ background: 'var(--mk-surface)' }}>
              {PEER_CHECKLIST.map((item) => (
                <label
                  key={item.id}
                  className="mk-focus flex items-start gap-3.5 rounded-xl border mk-hairline p-4 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 shrink-0 rounded accent-[var(--mk-accent-strong)]"
                  />
                  <span className="flex-1">
                    <span className="block text-base font-semibold">{item.label}</span>
                    <span className="block text-sm leading-relaxed mt-1" style={MUTED}>
                      {item.description}
                    </span>
                    <span className="block text-xs mt-2" style={FAINT}>
                      Listen for:{' '}
                      {item.signalsFr.map((sig, idx) => (
                        <span key={sig}>
                          {idx > 0 && ' · '}
                          <Fr className="font-semibold" style={{ color: 'var(--mk-ink)' }}>
                            {sig}
                          </Fr>
                        </span>
                      ))}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div id="coverage-tracker">
            <h3 className="font-display text-2xl mb-3">Syllabus Area A–E coverage tracker</h3>
            <p className="text-base leading-relaxed mb-5" style={MUTED}>
              Because Topic Conversation 1 always draws from Areas A or B and Topic Conversation 2 always draws from
              Areas C, D, or E, tracking both pools separately prevents last-minute blind spots.
            </p>
            <div className="grid gap-5 md:grid-cols-2 mb-6">
              <AreaPoolCard
                title="Topic Conversation 1 Pool"
                sub="Areas A & B"
                areas={CONVERSATION_ONE_AREAS}
              />
              <AreaPoolCard
                title="Topic Conversation 2 Pool"
                sub="Areas C, D & E"
                areas={CONVERSATION_TWO_AREAS}
              />
            </div>
            <ul className="list-disc pl-5 space-y-2 text-base leading-relaxed" style={MUTED}>
              {COVERAGE_TRACKER_TIPS.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl mb-4">Resources to share with students</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <LinkCard
              href={TOPICS_HUB_PATH}
              title="Topics and model answers"
              sub="16 topics across Areas A–E with four tense-shaped answers each"
            />
            <LinkCard
              href={ROLEPLAY_HUB_PATH}
              title="Role-play examples"
              sub="Six exam-style practice cards with short, complete model replies"
            />
            <LinkCard
              href={MARKING_PATH}
              title="How the exam is marked"
              sub="Worked role-play marks, Communication (15), and Quality of Language (15)"
            />
            <LinkCard
              href={MISTAKES_PATH}
              title="Common mistakes"
              sub="Agreement, être vs avoir, tense slips, and expanding short replies"
            />
          </div>
        </section>

        <PracticePanel
          heading="Try a live speaking prompt right now"
          body="Students can practise role plays and topic conversations out loud with instant feedback on reasons, tenses and clarity. Free to start, no card needed."
          button="Start practising free"
          cta="igcse_page_start"
        />
      </div>
    </MarketingLayout>
  );
}
