import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { getPublicLibrarySeo } from '../../config/publicLibrarySeo';
import { getCulturePage, CULTURE_PAGES } from '../../data/seo/culture';
import type { CulturePage } from '../../data/seo/idiomCultureTypes';
import { CULTURE_HUB_PATH, IDIOMS_HUB_PATH, culturePath } from '../../data/seo/pathConstants';
import { Eyebrow, Fr, LinkCard, PracticePanel } from './parts';
import { FAINT, MUTED } from './styles';

function CultureNotFound() {
  return (
    <MarketingLayout
      route={CULTURE_HUB_PATH}
      seo={getPublicLibrarySeo(CULTURE_HUB_PATH)!}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French culture', href: CULTURE_HUB_PATH },
        { label: 'Not found' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14">
        <h1 className="font-display text-3xl mb-4">Page not found</h1>
        <p style={MUTED}>
          <a href={CULTURE_HUB_PATH} className="mk-link">
            Back to the culture hub
          </a>
        </p>
      </div>
    </MarketingLayout>
  );
}

export function CulturePageView({ slug }: { slug: string }) {
  const page = getCulturePage(slug);
  if (!page) return <CultureNotFound />;

  const path = culturePath(page.slug);
  const related = page.related.map((s) => getCulturePage(s)).filter((p): p is CulturePage => p !== undefined);

  return (
    <MarketingLayout
      route={path}
      seo={getPublicLibrarySeo(path)!}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French culture', href: CULTURE_HUB_PATH },
        { label: page.title },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>
            <Fr>{page.frTitle}</Fr>
          </Eyebrow>
          <p className="text-5xl mb-4" aria-hidden="true">
            {page.illustration}
          </p>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">{page.title}</h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            {page.intro}
          </p>
        </header>

        {page.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-2xl mb-3">{section.heading}</h2>
            <p className="text-base leading-relaxed mb-4" style={MUTED}>
              {section.body}
            </p>
            {section.examples && (
              <ul className="flex flex-col gap-3 rounded-xl border mk-hairline p-5">
                {section.examples.map((ex) => (
                  <li key={ex.fr} className="text-sm leading-relaxed">
                    <Fr className="block text-base mb-1">{ex.fr}</Fr>
                    <span style={FAINT}>{ex.en}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {related.length > 0 && (
          <section>
            <h2 className="font-display text-2xl mb-5">Related topics</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {related.map((r) => (
                <li key={r.slug}>
                  <LinkCard href={culturePath(r.slug)} title={r.title} sub={r.frTitle} />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <p className="text-base leading-relaxed" style={MUTED}>
            {CULTURE_PAGES.length} culture guides · colourful phrases in the{' '}
            <a href={IDIOMS_HUB_PATH} className="mk-link">
              idiom gallery
            </a>
            .
          </p>
        </section>

        <PracticePanel
          heading="Talk about this theme out loud"
          body="Use two details from the page in a recorded answer. No marks here — just feedback."
          button="Start practising free"
          cta="culture_page_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}