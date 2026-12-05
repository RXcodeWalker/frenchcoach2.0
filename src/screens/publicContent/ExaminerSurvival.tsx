import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { EXAMINER_SURVIVAL_SEO } from '../../config/publicGuideSeo';
import {
  CURVEBALL_EXAMPLES,
  RECOVERY_STEPS,
  REPAIR_PHRASES,
  THINKING_FILLERS,
} from '../../data/seo/examinerSurvival';
import {
  EXAMINER_SURVIVAL_PATH,
  IGCSE_PATH,
  ROLEPLAY_HUB_PATH,
  TOPICS_HUB_PATH,
} from '../../data/seo/pathConstants';
import { Eyebrow, Fr, LinkCard, PracticePanel } from './parts';
import { FAINT, MUTED } from './styles';

// /igcse-french-speaking/examiner-survival. Thinking-time fillers, polite
// `vous` repair phrases, and the 3-step recovery formula for unexpected questions.

export function ExaminerSurvival() {
  return (
    <MarketingLayout
      route={EXAMINER_SURVIVAL_PATH}
      seo={EXAMINER_SURVIVAL_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'IGCSE French Speaking Exam', href: IGCSE_PATH },
        { label: 'Examiner survival guide' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>IGCSE French speaking</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            Examiner survival and thinking-time phrases for IGCSE French
          </h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            Freezing for five seconds or forgetting a single noun happens in real conversations. Having natural French
            fillers, polite clarification phrases, and a reliable three-step recovery pattern keeps the conversation
            moving even when a question catches you off guard.
          </p>
          <p className="text-base leading-relaxed mt-4" style={MUTED}>
            For the structure of Paper 3, see the{' '}
            <a href={IGCSE_PATH} className="mk-link">
              IGCSE French speaking exam guide
            </a>
            , or practise both parts on the{' '}
            <a href={TOPICS_HUB_PATH} className="mk-link">
              topic pages
            </a>{' '}
            and{' '}
            <a href={ROLEPLAY_HUB_PATH} className="mk-link">
              role-play examples
            </a>
            .
          </p>
        </header>

        <section aria-labelledby="section-fillers">
          <h2 id="section-fillers" className="font-display text-2xl mb-3 scroll-mt-24">
            1. Natural French thinking-time fillers
          </h2>
          <p className="text-base leading-relaxed mb-5" style={MUTED}>
            Instead of pausing in silence or saying “um” in English, use a short French bridge while your brain picks a
            verb. Phrases marked <strong style={{ color: 'var(--mk-ink)' }}>vous</strong> address the examiner
            politely; <strong style={{ color: 'var(--mk-ink)' }}>neutral</strong> phrases work in any conversation or
            role play.
          </p>

          <ul className="grid gap-3 sm:grid-cols-2">
            {THINKING_FILLERS.map((filler) => (
              <li
                key={filler.fr}
                className="rounded-xl border mk-hairline p-4 flex flex-col gap-2"
                style={{ background: 'var(--mk-surface)' }}
              >
                <div className="flex items-start justify-between gap-3">
                  <Fr className="text-base font-semibold">{filler.fr}</Fr>
                  <span
                    className="mk-chip rounded-full px-2.5 py-0.5 text-xs font-semibold shrink-0"
                    style={
                      filler.register === 'vous'
                        ? { color: 'var(--mk-accent)', borderColor: 'var(--mk-accent)' }
                        : undefined
                    }
                  >
                    {filler.register}
                  </span>
                </div>
                <p className="text-sm font-medium" style={MUTED}>
                  {filler.en}
                </p>
                <p className="text-xs leading-relaxed" style={MUTED}>
                  {filler.usageNote}
                </p>
                <p className="text-xs leading-relaxed pt-1 border-t mk-hairline" style={FAINT}>
                  Delivery: {filler.pronunciationNote}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="section-repair">
          <h2 id="section-repair" className="font-display text-2xl mb-3 scroll-mt-24">
            2. Polite clarification and repair phrases (vous)
          </h2>
          <p className="text-base leading-relaxed mb-5" style={MUTED}>
            If you miss a question or need a word explained, ask in French using{' '}
            <Fr className="font-semibold">vous</Fr>. Asking politely once or twice keeps the exchange natural; staying
            silent or switching into English breaks the flow and gives nothing to credit.
          </p>

          <ul className="space-y-3">
            {REPAIR_PHRASES.map((phrase) => (
              <li
                key={phrase.id}
                className="rounded-xl border mk-hairline p-4 md:p-5"
                style={{ background: 'var(--mk-surface)' }}
              >
                <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={FAINT}>
                  When: {phrase.situation}
                </p>
                <Fr as="p" className="text-base md:text-lg font-semibold leading-snug">
                  {phrase.fr}
                </Fr>
                <p className="text-sm mt-1" style={MUTED}>
                  {phrase.en}
                </p>
                <p className="text-xs mt-2 leading-relaxed" style={MUTED}>
                  {phrase.note}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="section-recovery">
          <h2 id="section-recovery" className="font-display text-2xl mb-3 scroll-mt-24">
            3. The 3-step recovery formula for curveball questions
          </h2>
          <p className="text-base leading-relaxed mb-5" style={MUTED}>
            When a question uses an unfamiliar topic angle or you forget a specific noun, do not try to translate the
            missing word word-for-word. Follow these three steps and talk around it using simple French you already
            control.
          </p>

          <div className="grid gap-3 sm:grid-cols-3 mb-8">
            {RECOVERY_STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-xl border mk-hairline p-4"
                style={{ background: 'var(--mk-accent-soft)', borderColor: 'var(--mk-accent)' }}
              >
                <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
                  Step {s.step}
                </p>
                <p className="text-base font-semibold mb-1">{s.title}</p>
                <p className="text-xs leading-relaxed mb-2" style={MUTED}>
                  {s.goal}
                </p>
                <Fr as="p" className="text-xs font-semibold">
                  {s.starterFr}
                </Fr>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            {CURVEBALL_EXAMPLES.map((ex, index) => {
              const fullAnswerFr = `${ex.steps.opinionFr} ${ex.steps.reasonFr} ${ex.steps.pivotFr}`;
              const fullAnswerEn = `${ex.steps.opinionEn} ${ex.steps.reasonEn} ${ex.steps.pivotEn}`;
              return (
                <article
                  key={ex.id}
                  aria-labelledby={`curveball-${ex.id}`}
                  className="rounded-2xl border mk-hairline p-5 md:p-6 space-y-4"
                  style={{ background: 'var(--mk-card)' }}
                >
                  <div>
                    <h3 id={`curveball-${ex.id}`} className="font-display text-xl mb-2 scroll-mt-24">
                      {index + 1}. {ex.title}
                    </h3>
                    <Fr as="p" className="text-lg font-semibold leading-snug">
                      « {ex.questionFr} »
                    </Fr>
                    <p className="text-sm mt-1" style={FAINT}>
                      {ex.questionEn}
                    </p>
                  </div>

                  <div className="rounded-xl border mk-hairline p-4 space-y-1.5 text-sm" style={{ background: 'var(--mk-surface)' }}>
                    <p style={MUTED}>
                      <strong style={{ color: 'var(--mk-ink)' }}>The trap:</strong> {ex.missingWordTrap}
                    </p>
                    <p style={MUTED}>
                      <strong style={{ color: 'var(--mk-ink)' }}>How to talk around it:</strong>{' '}
                      {ex.circumlocutionTrick}
                    </p>
                  </div>

                  <ol className="space-y-3">
                    <li className="pl-3 border-l-2" style={{ borderColor: 'var(--mk-accent)' }}>
                      <p className="text-xs font-semibold uppercase tracking-wide mb-0.5" style={{ color: 'var(--mk-accent)' }}>
                        Step 1 · Opinion
                      </p>
                      <Fr as="p" className="text-base font-semibold">
                        {ex.steps.opinionFr}
                      </Fr>
                      <p className="text-xs mt-0.5" style={MUTED}>
                        {ex.steps.opinionEn}
                      </p>
                    </li>
                    <li className="pl-3 border-l-2" style={{ borderColor: 'var(--mk-accent)' }}>
                      <p className="text-xs font-semibold uppercase tracking-wide mb-0.5" style={{ color: 'var(--mk-accent)' }}>
                        Step 2 · Reason
                      </p>
                      <Fr as="p" className="text-base font-semibold">
                        {ex.steps.reasonFr}
                      </Fr>
                      <p className="text-xs mt-0.5" style={MUTED}>
                        {ex.steps.reasonEn}
                      </p>
                    </li>
                    <li className="pl-3 border-l-2" style={{ borderColor: 'var(--mk-accent)' }}>
                      <p className="text-xs font-semibold uppercase tracking-wide mb-0.5" style={{ color: 'var(--mk-accent)' }}>
                        Step 3 · Example / Tense shift
                      </p>
                      <Fr as="p" className="text-base font-semibold">
                        {ex.steps.pivotFr}
                      </Fr>
                      <p className="text-xs mt-0.5" style={MUTED}>
                        {ex.steps.pivotEn}
                      </p>
                    </li>
                  </ol>

                  <div className="pt-3 border-t mk-hairline">
                    <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--mk-good)' }}>
                      Full spoken recovery
                    </p>
                    <Fr as="p" className="text-base leading-relaxed font-semibold">
                      {fullAnswerFr}
                    </Fr>
                    <p className="text-sm leading-relaxed mt-1.5" style={MUTED}>
                      {fullAnswerEn}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="survival-next">
          <h2 id="survival-next" className="font-display text-2xl mb-4 scroll-mt-24">
            Where to practise next
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <LinkCard
              href={TOPICS_HUB_PATH}
              title="Topics and model answers"
              sub="Practise opinion, past and future answers across 16 topics"
            />
            <LinkCard
              href={ROLEPLAY_HUB_PATH}
              title="Role-play examples"
              sub="Six worked role plays with polite vous replies"
            />
            <LinkCard
              href={IGCSE_PATH}
              title="IGCSE French speaking exam guide"
              sub="Paper 3 timings, parts and how the 40 marks work"
            />
          </div>
        </section>

        <PracticePanel
          heading="Practise thinking on your feet"
          body="Answer unfamiliar questions out loud, test these fillers, and see how clearly your French comes across. Free to start, no card needed."
          button="Start practising free"
          cta="igcse_page_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
