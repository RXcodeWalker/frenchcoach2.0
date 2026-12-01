import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { CULTURE_HUB_SEO } from '../../config/publicLibrarySeo';
import { CULTURE_PAGES } from '../../data/seo/culture';
import { CULTURE_HUB_PATH, IDIOMS_HUB_PATH, culturePath } from '../../data/seo/pathConstants';
import { Eyebrow, LinkCard, PracticePanel } from './parts';
import { FAINT, MUTED } from './styles';

/** /culture: food, festivals, music, regions, francophonie and school life. */
export function CultureHub() {
  return (
    <MarketingLayout
      route={CULTURE_HUB_PATH}
      seo={CULTURE_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French culture' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>Free French library</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            French culture for GCSE and A-Level learners
          </h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            Six short guides — food, festivals, music, regions, the francophone world and school life in France. Each
            page is original copy meant for conversation prep: facts you can drop into opinions, past holidays and future
            plans without sounding like a textbook translation.
          </p>
        </header>

        <section>
          <h2 className="font-display text-2xl mb-3">How to use these pages</h2>
          <p className="text-base leading-relaxed mb-3" style={MUTED}>
            Read one theme, note two French details that interest you, then explain them out loud in your own words.
            Examiners like comparison — your school versus un lycée français, your local festival versus le 14 Juillet.
          </p>
          <p className="text-base leading-relaxed" style={MUTED}>
            For colourful expressions, browse the{' '}
            <a href={IDIOMS_HUB_PATH} className="mk-link">
              idiom gallery
            </a>{' '}
            (slang and verlan are marked when they are not exam-safe).
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl mb-5">Culture topics</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {CULTURE_PAGES.map((c) => (
              <li key={c.slug}>
                <LinkCard
                  href={culturePath(c.slug)}
                  title={`${c.illustration} ${c.title}`}
                  sub={c.frTitle}
                />
              </li>
            ))}
          </ul>
          <p className="text-xs leading-relaxed mt-4" style={FAINT}>
            Hand-written for the public site — not imported from Learn or exam sets.
          </p>
        </section>

        <PracticePanel
          heading="Turn culture into speaking practice"
          body="Pick a theme, answer a question out loud and get AI feedback. Free to start."
          button="Start practising free"
          cta="culture_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}