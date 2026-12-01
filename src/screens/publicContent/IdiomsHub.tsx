import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { IDIOMS_HUB_SEO } from '../../config/publicLibrarySeo';
import { IDIOM_PAGES } from '../../data/seo/idioms';
import { CULTURE_HUB_PATH, IDIOMS_HUB_PATH, idiomPath } from '../../data/seo/pathConstants';
import { Eyebrow, LinkCard, PracticePanel } from './parts';
import { FAINT, MUTED } from './styles';

const registerLabel: Record<string, string> = {
  standard: 'Everyday idiom',
  slang: 'Informal — not exam-safe',
  verlan: 'Verlan — understand, don’t use in orals',
};

/** /idioms: illustrated idioms with origins and register notes. */
export function IdiomsHub() {
  return (
    <MarketingLayout
      route={IDIOMS_HUB_PATH}
      seo={IDIOMS_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French idioms' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>Free French library</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            French idioms, slang and verlan — with origin stories
          </h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            {IDIOM_PAGES.length} entries: everyday expressions like{' '}
            <span lang="fr">avoir le cafard</span>, a few informal slang phrases, and two verlan words learners hear in
            music and online. Each page gives the literal meaning, a plain English gloss, a short history and a sentence
            you can reuse in conversation practice.
          </p>
        </header>

        <section>
          <h2 className="font-display text-2xl mb-3">Register matters</h2>
          <p className="text-base leading-relaxed mb-3" style={MUTED}>
            IGCSE and A-Level orals reward clear, polite French. Slang and verlan are useful for understanding films,
            lyrics and friends — we mark them so you do not slip them into a role-play with a stranger. Standard idioms
            here are classroom-friendly if the topic fits.
          </p>
          <p className="text-base leading-relaxed" style={MUTED}>
            For culture topics (food, school, festivals), see the{' '}
            <a href={CULTURE_HUB_PATH} className="mk-link">
              French culture hub
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl mb-5">Browse idioms</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {IDIOM_PAGES.map((i) => (
              <li key={i.slug}>
                <LinkCard
                  href={idiomPath(i.slug)}
                  title={`${i.illustration} ${i.title}`}
                  sub={`${registerLabel[i.register]} · ${i.phraseEn}`}
                />
              </li>
            ))}
          </ul>
          <p className="text-xs leading-relaxed mt-4" style={FAINT}>
            Content is written for French Coach — not taken from exam papers or the in-app question bank.
          </p>
        </section>

        <PracticePanel
          heading="Say these phrases out loud"
          body="Pick an idiom, record yourself using it in a sentence, and get feedback in Learn. Free to start."
          button="Start practising free"
          cta="idioms_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}