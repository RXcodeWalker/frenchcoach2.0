import { useEffect, type ReactNode } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Seo } from '../SEO';
import { PAGE_SEO, type PageSeo } from '../../config/seo';
import { SiteHeader } from '../marketing/SiteHeader';
import { startPractisingFree } from '../marketing/startPractisingFree';
import { SITE_ABOUT_LINKS, SITE_LINK_GROUPS, SITE_REFERENCE_LINKS } from '../marketing/siteLinks';
import { useSignedInApp } from '../marketing/useSignedInApp';
import { MarketingLink } from '../marketing/MarketingLink';
import { recordRecentResource } from '../../services/resources/recentResources';

const FOOTER_LINK =
  'mk-link mk-focus text-[13.5px] leading-snug py-1.5 min-h-[44px] sm:min-h-[34px] inline-flex items-center rounded-md';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface Props {
  children: ReactNode;
  /** Rendered as a visible breadcrumb trail. Omit on the root landing page. */
  breadcrumb?: BreadcrumbItem[];
  /** Path-only route key looked up in PAGE_SEO, e.g. "/about". */
  route: string;
  /** The landing page: the header's section items scroll in place and track the reading position. */
  landing?: boolean;
  /** A head built from the page's content (public topic / role-play pages); otherwise PAGE_SEO[route]. */
  seo?: PageSeo;
}

// Router-free, AppProvider-free, motion-free shell for public marketing pages
// (Landing, Story, IgcseFrenchSpeaking, FrenchRoleplayPractice). Must stay
// SSR-safe for the Stage C prerender: no window/localStorage during render,
// no framer-motion. <a href> throughout, not <Link>, so each marketing page
// stays a cheap, independently-loadable static document. The `.marketing`
// class scopes src/styles/marketing.css's editorial tokens to this tree only
// — app screens never see them.
function stripBrandSuffix(title: string): string {
  return title.replace(/\s*[|—–-]\s*French\s*Coach.*$/i, '').trim() || title;
}

export function MarketingLayout({ children, breadcrumb, route, landing = false, seo }: Props) {
  const { isSignedInApp, isRealAccount } = useSignedInApp();

  useEffect(() => {
    if (!isSignedInApp || landing) return;
    const pathname = typeof window !== 'undefined' ? window.location.pathname : route;
    const rawTitle = seo?.title ?? PAGE_SEO[route]?.title ?? breadcrumb?.[breadcrumb.length - 1]?.label ?? '';
    if (!rawTitle) return;
    recordRecentResource({
      path: pathname || route,
      title: stripBrandSuffix(rawTitle),
    });
  }, [isSignedInApp, landing, route, seo?.title, breadcrumb]);

  const aboutLinks = isRealAccount
    ? SITE_ABOUT_LINKS.map((link) =>
        link.href === '/login' ? { label: 'Your profile', shortLabel: 'Profile', href: '/profile' } : link,
      )
    : SITE_ABOUT_LINKS;

  return (
    <div className="marketing min-h-screen flex flex-col">
      <Seo route={route} entry={seo} />
      <SiteHeader onLanding={landing} currentPath={route} breadcrumb={breadcrumb} />

      <main className="flex-1">{children}</main>

      <footer className="relative border-t mk-hairline mt-16">
        {/* Signature micro-ribbon: subtle French tricolour fading through the brand violet */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(37, 99, 235, 0.45) 28%, var(--mk-accent) 50%, rgba(225, 29, 72, 0.45) 72%, transparent 100%)',
          }}
        />

        <div className="max-w-6xl mx-auto px-4 md:px-6 pt-12 pb-10">
          {/* Tier 1: Brand header & primary actions */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-8 border-b mk-hairline">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3 flex-wrap">
                <MarketingLink
                  href="/"
                  className="mk-focus inline-flex items-center gap-2.5 rounded-md min-h-[44px]"
                  aria-label="French Coach home"
                >
                  <span aria-hidden="true" className="mk-logo-mark">
                    F
                  </span>
                  <span className="font-display text-xl tracking-tight">French Coach</span>
                </MarketingLink>
                <span
                  aria-hidden="true"
                  className="inline-flex h-2.5 w-5 rounded-full overflow-hidden border mk-hairline-strong shrink-0"
                >
                  <span className="flex-1" style={{ background: '#2563EB' }} />
                  <span className="flex-1" style={{ background: '#F4F2ED' }} />
                  <span className="flex-1" style={{ background: '#E11D48' }} />
                </span>
                <span className="mk-chip text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                  Cambridge 0520
                </span>
              </div>
              <p className="text-[13.5px] leading-relaxed" style={{ color: 'var(--mk-ink-muted)' }}>
                Speaking-practice coach for IGCSE French learners.{' '}
                <span lang="fr" className="italic" style={{ color: 'var(--mk-accent)' }}>
                  Fait pour parler.
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isSignedInApp ? (
                <>
                  <MarketingLink
                    href="/resources"
                    className="mk-cta-secondary mk-focus border mk-hairline-strong px-4 min-h-[44px] sm:min-h-[40px] rounded-full text-[13px] font-semibold inline-flex items-center"
                  >
                    All resources
                  </MarketingLink>
                  <MarketingLink
                    href="/"
                    className="mk-cta mk-focus px-4 min-h-[44px] sm:min-h-[40px] rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    Back to App Home
                    <ArrowRight size={14} aria-hidden="true" />
                  </MarketingLink>
                </>
              ) : (
                <>
                  <a
                    href="/igcse-french-speaking"
                    className="mk-cta-secondary mk-focus border mk-hairline-strong px-4 min-h-[44px] sm:min-h-[40px] rounded-full text-[13px] font-semibold inline-flex items-center"
                  >
                    Exam guide
                  </a>
                  <button
                    type="button"
                    onClick={() => startPractisingFree('final_start')}
                    className="mk-cta mk-focus px-4 min-h-[44px] sm:min-h-[40px] rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    Start practising free
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Tier 2: Balanced 4-column link directory */}
          <div className="py-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
            {SITE_LINK_GROUPS.map((group) => (
              <nav key={group.title} aria-label={group.title} className="flex flex-col items-start">
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.14em] mb-2.5"
                  style={{ color: 'var(--mk-ink-faint)' }}
                >
                  {group.shortTitle ?? group.title}
                </p>
                <ul className="flex flex-col items-start w-full">
                  {group.links.map((link) => (
                    <li key={link.href} className="w-full">
                      <MarketingLink href={link.href} className={FOOTER_LINK} style={{ color: 'var(--mk-ink-muted)' }}>
                        {link.shortLabel ?? link.label}
                      </MarketingLink>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            <nav aria-label="About French Coach" className="flex flex-col items-start">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.14em] mb-2.5"
                style={{ color: 'var(--mk-ink-faint)' }}
              >
                About &amp; Legal
              </p>
              <ul className="flex flex-col items-start w-full">
                {aboutLinks.map((link) => (
                  <li key={link.href} className="w-full">
                    <MarketingLink href={link.href} className={FOOTER_LINK} style={{ color: 'var(--mk-ink-muted)' }}>
                      {link.shortLabel ?? link.label}
                    </MarketingLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Tier 3: Reference & Library structured 3-column inset matrix */}
          <div className="rounded-2xl border mk-hairline p-5 sm:p-6" style={{ background: 'var(--mk-surface)' }}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <p className="mk-eyebrow">Reference &amp; Library</p>
                <p className="text-xs mt-1" style={{ color: 'var(--mk-ink-muted)' }}>
                  Grammar, vocabulary, listening &amp; pronunciation hubs
                </p>
              </div>
              <span
                className="mk-chip text-[11px] font-medium px-2.5 py-1 rounded-full self-start sm:self-center whitespace-nowrap"
              >
                {SITE_REFERENCE_LINKS.length} free hubs
              </span>
            </div>

            <nav
              aria-label="Reference and Library"
              className="mt-4 pt-4 border-t mk-hairline grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-0.5"
            >
              {SITE_REFERENCE_LINKS.map((link) => (
                <MarketingLink
                  key={link.href}
                  href={link.href}
                  className="group mk-link mk-focus text-[13.5px] leading-snug py-1.5 min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-between gap-2 rounded-md"
                  style={{ color: 'var(--mk-ink-muted)' }}
                >
                  <span>{link.shortLabel ?? link.label}</span>
                  <ChevronRight
                    size={14}
                    aria-hidden="true"
                    className="shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    style={{ color: 'var(--mk-ink-faint)' }}
                  />
                </MarketingLink>
              ))}
            </nav>
          </div>

          {/* Tier 4: Colophon & Cambridge non-affiliation notice */}
          <div className="pt-7 mt-8 border-t mk-hairline flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-xs leading-relaxed max-w-2xl" style={{ color: 'var(--mk-ink-faint)' }}>
              An independent practice tool, not affiliated with or endorsed by Cambridge Assessment International
              Education.
            </p>
            <div className="inline-flex items-center gap-2.5 shrink-0">
              <svg
                aria-hidden="true"
                width="18"
                height="14"
                viewBox="0 0 18 14"
                fill="none"
                className="shrink-0"
                style={{ color: 'var(--mk-accent)' }}
              >
                <rect x="0" y="5" width="2" height="4" rx="1" fill="currentColor" fillOpacity="0.5" />
                <rect x="4" y="2" width="2" height="10" rx="1" fill="currentColor" fillOpacity="0.8" />
                <rect x="8" y="0" width="2" height="14" rx="1" fill="currentColor" />
                <rect x="12" y="3" width="2" height="8" rx="1" fill="currentColor" fillOpacity="0.8" />
                <rect x="16" y="5" width="2" height="4" rx="1" fill="currentColor" fillOpacity="0.5" />
              </svg>
              <span lang="fr" className="text-xs font-medium italic tracking-wide" style={{ color: 'var(--mk-ink-muted)' }}>
                Bonne chance pour l’oral.
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
