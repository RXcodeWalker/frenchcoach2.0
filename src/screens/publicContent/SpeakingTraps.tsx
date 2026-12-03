import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { SPEAKING_TRAPS_SEO } from '../../config/publicGuideSeo';
import {
  IGCSE_PATH,
  MISTAKES_PATH,
  SPEAKING_TRAPS_PATH,
  TOPICS_HUB_PATH,
} from '../../data/seo/pathConstants';
import { SPEAKING_TRAP_CATEGORIES } from '../../data/seo/speakingTraps';
import { Eyebrow, Fr, LinkCard, PracticePanel } from './parts';
import { FAINT, MUTED } from './styles';

// /igcse-french-speaking/speaking-traps. Sixteen spoken traps where literal
// English-to-French translation leads learners astray.

const TOTAL_TRAPS = SPEAKING_TRAP_CATEGORIES.reduce((sum, cat) => sum + cat.traps.length, 0);

export function SpeakingTraps() {
  return (
    <MarketingLayout
      route={SPEAKING_TRAPS_PATH}
      seo={SPEAKING_TRAPS_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'IGCSE French Speaking Exam', href: IGCSE_PATH },
        { label: 'Speaking traps' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>IGCSE French speaking</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            Speaking traps: English-to-French confusions
          </h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            When speaking without a script, it is natural to translate an English sentence word for word. These{' '}
            {TOTAL_TRAPS} traps are the spots where literal English produces the wrong verb, preposition, or time
            word in French—along with the rule and a quick memory hook for each.
          </p>
          <p className="text-base leading-relaxed mt-4" style={MUTED}>
            For structural slips such as gender agreement, être vs. avoir, and tense choice, see{' '}
            <a href={MISTAKES_PATH} className="mk-link">
              common mistakes in IGCSE French speaking
            </a>
            .
          </p>
          <nav aria-label="Trap categories" className="flex flex-wrap gap-2 mt-6">
            {SPEAKING_TRAP_CATEGORIES.map((cat) => (
              <a
                key={cat.id}
                href={`#trap-${cat.id}`}
                className="mk-chip mk-focus rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
              >
                {cat.title}
              </a>
            ))}
          </nav>
        </header>

        {SPEAKING_TRAP_CATEGORIES.map((cat) => (
          <section key={cat.id} id={`trap-${cat.id}`} aria-labelledby={`heading-${cat.id}`}>
            <h2 id={`heading-${cat.id}`} className="font-display text-2xl mb-3 scroll-mt-24">
              {cat.title}
            </h2>
            <p className="text-base leading-relaxed mb-5" style={MUTED}>
              {cat.lead}
            </p>

            <ul className="space-y-4">
              {cat.traps.map((trap) => (
                <li
                  key={trap.title}
                  className="rounded-xl border mk-hairline p-4 md:p-5"
                  style={{ background: 'var(--mk-surface)' }}
                >
                  <h3 className="text-lg font-semibold mb-1">{trap.title}</h3>
                  <p className="text-sm mb-3" style={FAINT}>
                    Meaning: “{trap.english}”
                  </p>
                  <p className="text-base">
                    <Fr className="mk-mark-bad line-through decoration-1">{trap.wrong}</Fr>
                  </p>
                  <p className="text-base mt-1.5">
                    <Fr className="mk-mark-good font-semibold">{trap.right}</Fr>
                  </p>
                  <p className="text-sm mt-3 leading-relaxed" style={MUTED}>
                    {trap.rule}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section>
          <h2 className="font-display text-2xl mb-4">Where to go next</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <LinkCard
              href={MISTAKES_PATH}
              title="Common mistakes in IGCSE French speaking"
              sub="Agreement, être vs. avoir, tense choice, and answers that stop too soon"
            />
            <LinkCard
              href={TOPICS_HUB_PATH}
              title="Topics and model answers"
              sub="See natural verbs and time expressions used in full spoken answers"
            />
            <LinkCard
              href={IGCSE_PATH}
              title="IGCSE French speaking exam guide"
              sub="How Paper 3 works and how to prepare each section"
            />
          </div>
        </section>

        <PracticePanel
          heading="Catch literal translations as you speak"
          body="Practise speaking out loud and get clear feedback on word choice, prepositions, and grammar. Free to start, no card needed."
          button="Start practising free"
          cta="igcse_page_start"
        />
      </div>
    </MarketingLayout>
  );
}
