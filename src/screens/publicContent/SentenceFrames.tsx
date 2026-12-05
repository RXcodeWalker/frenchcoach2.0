import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { SENTENCE_FRAMES_SEO } from '../../config/publicGuideSeo';
import {
  IGCSE_PATH,
  ROLEPLAY_HUB_PATH,
  SENTENCE_FRAMES_PATH,
  TOPICS_HUB_PATH,
} from '../../data/seo/pathConstants';
import { SENTENCE_FRAME_CATEGORIES } from '../../data/seo/sentenceFrames';
import { Eyebrow, Fr, LinkCard, PracticePanel } from './parts';
import { FAINT, MUTED } from './styles';

// /igcse-french-speaking/sentence-frames. Reusable speaking structures for
// IGCSE French topic conversations and role plays (CEFR A2–B1).

const TOTAL_FRAMES = SENTENCE_FRAME_CATEGORIES.reduce((sum, cat) => sum + cat.frames.length, 0);

export function SentenceFrames() {
  return (
    <MarketingLayout
      route={SENTENCE_FRAMES_PATH}
      seo={SENTENCE_FRAMES_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'IGCSE French Speaking Exam', href: IGCSE_PATH },
        { label: 'Sentence frames & opinion bank' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>IGCSE French speaking</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            Communicative sentence frames and opinion bank
          </h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            {TOTAL_FRAMES} adaptable spoken structures across six everyday functions: giving nuanced views,
            justifying answers, contrasting past and present, outlining future plans, telling a short story, and
            handling role-play problems politely.
          </p>
          <p className="text-base leading-relaxed mt-4" style={MUTED}>
            Swap in vocabulary from the{' '}
            <a href={TOPICS_HUB_PATH} className="mk-link">
              topic pages and model answers
            </a>{' '}
            or apply the polite requests in the{' '}
            <a href={ROLEPLAY_HUB_PATH} className="mk-link">
              role-play examples
            </a>
            .
          </p>
          <nav aria-label="Frame categories" className="flex flex-wrap gap-2 mt-6">
            {SENTENCE_FRAME_CATEGORIES.map((cat) => (
              <a
                key={cat.id}
                href={`#frame-${cat.id}`}
                className="mk-chip mk-focus rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
              >
                {cat.title}
              </a>
            ))}
          </nav>
        </header>

        {SENTENCE_FRAME_CATEGORIES.map((cat) => (
          <section key={cat.id} id={`frame-${cat.id}`} aria-labelledby={`heading-${cat.id}`}>
            <h2 id={`heading-${cat.id}`} className="font-display text-2xl mb-3 scroll-mt-24">
              {cat.title}
            </h2>
            <p className="text-base leading-relaxed mb-5" style={MUTED}>
              {cat.lead}
            </p>

            <ul className="space-y-3 mb-5">
              {cat.frames.map((frame) => (
                <li
                  key={frame.fr}
                  className="rounded-xl border mk-hairline p-4 md:p-5"
                  style={{ background: 'var(--mk-surface)' }}
                >
                  <p className="text-base font-semibold">
                    <Fr>{frame.fr}</Fr>
                  </p>
                  <p className="text-sm mt-1" style={FAINT}>
                    {frame.en}
                  </p>

                  <div className="mt-3 pt-3 border-t mk-hairline">
                    <p className="text-base leading-relaxed">
                      <Fr>{frame.exampleFr}</Fr>
                    </p>
                    <p className="text-sm mt-1" style={MUTED}>
                      {frame.exampleEn}
                    </p>
                  </div>

                  <p className="text-sm mt-3 leading-relaxed" style={MUTED}>
                    {frame.note}
                  </p>
                </li>
              ))}
            </ul>

            <p
              className="text-sm leading-relaxed pl-4 border-l-2"
              style={{ borderColor: 'var(--mk-accent)', ...MUTED }}
            >
              {cat.tip}
            </p>
          </section>
        ))}

        <section>
          <h2 className="font-display text-2xl mb-4">Where to use these frames</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <LinkCard
              href={TOPICS_HUB_PATH}
              title="Topics and model answers"
              sub="See how these structures work inside full topic-conversation answers"
            />
            <LinkCard
              href={ROLEPLAY_HUB_PATH}
              title="Role-play examples"
              sub="Practise short, polite replies in customer and everyday situations"
            />
            <LinkCard
              href={IGCSE_PATH}
              title="IGCSE French speaking exam guide"
              sub="Exam structure, timings, and how the three parts fit together"
            />
          </div>
        </section>

        <PracticePanel
          heading="Put these frames into your own answers"
          body="Practise answering topic questions and role plays out loud, and get coaching on your grammar and range. Free to start, no card needed."
          button="Start practising free"
          cta="igcse_page_start"
        />
      </div>
    </MarketingLayout>
  );
}
