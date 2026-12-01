import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { getPublicLibrarySeo } from '../../config/publicLibrarySeo';
import { getIdiomPage, IDIOM_PAGES } from '../../data/seo/idioms';
import type { IdiomPage } from '../../data/seo/idiomCultureTypes';
import { CULTURE_HUB_PATH, IDIOMS_HUB_PATH, idiomPath } from '../../data/seo/pathConstants';
import { Eyebrow, Fr, LinkCard, PracticePanel } from './parts';
import { FAINT, MUTED } from './styles';

const registerNote: Record<IdiomPage['register'], string> = {
  standard: 'Everyday idiom — fine in informal topic conversation if it fits naturally.',
  slang: 'Informal slang. Useful to understand friends and lyrics; avoid in a formal exam role-play.',
  verlan: 'Verlan (reversed syllables). Great for comprehension — examiners expect polite register with strangers.',
};

function IdiomNotFound() {
  return (
    <MarketingLayout
      route={IDIOMS_HUB_PATH}
      seo={getPublicLibrarySeo(IDIOMS_HUB_PATH)!}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French idioms', href: IDIOMS_HUB_PATH },
        { label: 'Not found' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14">
        <h1 className="font-display text-3xl mb-4">Idiom not found</h1>
        <p style={MUTED}>
          <a href={IDIOMS_HUB_PATH} className="mk-link">
            Back to the idioms gallery
          </a>
        </p>
      </div>
    </MarketingLayout>
  );
}

export function IdiomPageView({ slug }: { slug: string }) {
  const idiom = getIdiomPage(slug);
  if (!idiom) return <IdiomNotFound />;

  const path = idiomPath(idiom.slug);
  const related = idiom.related.map((s) => getIdiomPage(s)).filter((p): p is IdiomPage => p !== undefined);

  return (
    <MarketingLayout
      route={path}
      seo={getPublicLibrarySeo(path)!}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French idioms', href: IDIOMS_HUB_PATH },
        { label: idiom.title },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>French idiom</Eyebrow>
          <p className="text-5xl mb-4" aria-hidden="true">
            {idiom.illustration}
          </p>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-2">
            <Fr>{idiom.phraseFr}</Fr>
          </h1>
          <p className="text-lg leading-relaxed mb-4" style={MUTED}>
            {idiom.meaningEn} Literally: “{idiom.literalEn}”.
          </p>
          <p className="text-sm rounded-xl border mk-hairline px-4 py-3" style={MUTED}>
            {registerNote[idiom.register]}
          </p>
        </header>

        <section>
          <h2 className="font-display text-2xl mb-3">Where it comes from</h2>
          <p className="text-base leading-relaxed" style={MUTED}>
            {idiom.origin}
          </p>
        </section>

        <section className="rounded-2xl border mk-hairline p-6 md:p-7" style={{ background: 'var(--mk-surface)' }}>
          <h2 className="font-display text-2xl mb-3">In a sentence</h2>
          <Fr as="p" className="text-lg leading-relaxed mb-2">
            {idiom.inContext.fr}
          </Fr>
          <p className="text-sm" style={FAINT}>
            {idiom.inContext.en}
          </p>
        </section>

        {related.length > 0 && (
          <section>
            <h2 className="font-display text-2xl mb-5">Related idioms</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {related.map((r) => (
                <li key={r.slug}>
                  <LinkCard href={idiomPath(r.slug)} title={r.title} sub={r.phraseEn} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <h2 className="font-display text-2xl mb-3">More to explore</h2>
          <p className="text-base leading-relaxed mb-4" style={MUTED}>
            Pair idioms with cultural context — festivals, food and school routines — in the{' '}
            <a href={CULTURE_HUB_PATH} className="mk-link">
              culture hub
            </a>
            . Currently {IDIOM_PAGES.length} idioms in the gallery.
          </p>
        </section>

        <PracticePanel
          heading="Use this idiom in speech"
          body="Record an answer that weaves the phrase into your own story. French Coach gives feedback without marks."
          button="Start practising free"
          cta="idiom_page_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}