import { useState, type ReactNode } from 'react';
import { ArrowUpRight, BookOpen, CalendarCheck, Compass, MessageSquareQuote } from 'lucide-react';
import { SITE_LINK_GROUPS, SITE_REFERENCE_LINKS } from '../../components/marketing/siteLinks';
import { MarketingLink } from '../../components/marketing/MarketingLink';

type GroupKey = 'understand' | 'models' | 'practise';
type FilterKey = 'all' | GroupKey | 'reference';

const GROUP_KEYS: readonly GroupKey[] = ['understand', 'models', 'practise'];

const GROUP_ICONS: Record<GroupKey, ReactNode> = {
  understand: <Compass size={15} />,
  models: <MessageSquareQuote size={15} />,
  practise: <CalendarCheck size={15} />,
};

const FILTERS: { key: FilterKey; label: string; count: number }[] = [
  {
    key: 'all',
    label: 'All resources',
    count: SITE_LINK_GROUPS.reduce((sum, g) => sum + g.links.length, 0) + SITE_REFERENCE_LINKS.length,
  },
  { key: 'understand', label: 'Understand the exam', count: SITE_LINK_GROUPS[0]?.links.length ?? 0 },
  { key: 'models', label: 'Model answers', count: SITE_LINK_GROUPS[1]?.links.length ?? 0 },
  { key: 'practise', label: 'Practise & plan', count: SITE_LINK_GROUPS[2]?.links.length ?? 0 },
  { key: 'reference', label: 'Reference & Library', count: SITE_REFERENCE_LINKS.length },
];

// The landing page's index of everything else on the site, grouped by what the
// visitor wants to do. Rendered inside the "The exam" section; reads the same
// list as the footer (siteLinks.ts), so the two never disagree.
export function GuideLinks() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  const visibleGroups = SITE_LINK_GROUPS.map((group, index) => ({
    group,
    key: GROUP_KEYS[index] ?? 'understand',
  })).filter(({ key }) => activeFilter === 'all' || activeFilter === key);

  const showReference = activeFilter === 'all' || activeFilter === 'reference';
  const singleGroupSelected = activeFilter !== 'all' && activeFilter !== 'reference';

  return (
    <div className="mt-16 pt-12 border-t mk-hairline">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
        <div>
          <h3 className="font-display text-2xl md:text-3xl mb-2">Free guides, before you start</h3>
          <p className="text-[15px] leading-relaxed max-w-2xl" style={{ color: 'var(--mk-ink-muted)' }}>
            Everything is free to read, with no account. Pick where you are.
          </p>
        </div>

        <div role="group" aria-label="Filter study guides" className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(filter.key)}
                className="mk-focus inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors"
                style={
                  isActive
                    ? {
                        background: 'var(--mk-accent-strong)',
                        color: 'var(--mk-accent-ink)',
                        borderColor: 'var(--mk-accent-strong)',
                      }
                    : {
                        background: 'var(--mk-surface)',
                        color: 'var(--mk-ink-muted)',
                        borderColor: 'var(--mk-hairline)',
                      }
                }
              >
                <span>{filter.label}</span>
                <span
                  className="tabular-nums text-[11px] px-1.5 py-0.5 rounded-full"
                  style={
                    isActive
                      ? { background: 'rgba(255, 255, 255, 0.18)', color: 'var(--mk-accent-ink)' }
                      : { background: 'var(--mk-hairline)', color: 'var(--mk-ink-muted)' }
                  }
                >
                  {filter.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {visibleGroups.length > 0 && (
        <div className={singleGroupSelected ? 'grid grid-cols-1 gap-5' : 'grid grid-cols-1 lg:grid-cols-3 gap-5'}>
          {visibleGroups.map(({ group, key }) => (
            <div key={group.title} className="mk-card rounded-2xl p-5 flex flex-col">
              <div className="flex items-center justify-between gap-3 pb-3.5 border-b mk-hairline">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className="mk-icon-tile w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0"
                  >
                    {GROUP_ICONS[key]}
                  </span>
                  <h4 className="text-[15px] font-semibold leading-snug">{group.title}</h4>
                </div>
                <span className="mk-chip text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums shrink-0">
                  {group.links.length}
                </span>
              </div>

              <ul
                className={
                  singleGroupSelected
                    ? 'mt-2 grid grid-cols-1 md:grid-cols-2 gap-x-6 divide-y md:divide-y-0 mk-hairline'
                    : 'mt-1 divide-y mk-hairline'
                }
              >
                {group.links.map((link) => (
                  <li key={link.href} className={singleGroupSelected ? 'border-b mk-hairline md:last:border-b-0' : ''}>
                    <MarketingLink
                      href={link.href}
                      className="mk-focus group flex items-start justify-between gap-3 py-3 px-2 -mx-2 rounded-xl transition-colors hover:bg-[var(--mk-surface)]"
                    >
                      <span className="min-w-0">
                        <span className="block text-[14.5px] font-semibold leading-snug mk-link">{link.label}</span>
                        <span className="block text-xs leading-relaxed mt-0.5" style={{ color: 'var(--mk-ink-muted)' }}>
                          {link.hint}
                        </span>
                      </span>
                      <ArrowUpRight
                        size={15}
                        className="shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        style={{ color: 'var(--mk-ink-faint)' }}
                        aria-hidden="true"
                      />
                    </MarketingLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {showReference && (
        <div className={`mk-card rounded-2xl p-5 md:p-6 ${visibleGroups.length > 0 ? 'mt-5' : ''}`}>
          <div className="flex items-center justify-between gap-3 pb-4 border-b mk-hairline">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className="mk-icon-tile w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0"
              >
                <BookOpen size={15} />
              </span>
              <div className="min-w-0">
                <h4 className="text-[15px] font-semibold leading-snug">Reference &amp; Library</h4>
                <p className="text-xs mt-0.5" style={{ color: 'var(--mk-ink-muted)' }}>
                  Grammar, vocabulary, audio, and quick tools for daily study.
                </p>
              </div>
            </div>
            <span className="mk-chip text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums shrink-0">
              {SITE_REFERENCE_LINKS.length} hubs
            </span>
          </div>

          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {SITE_REFERENCE_LINKS.map((link) => (
              <li key={link.href}>
                <MarketingLink
                  href={link.href}
                  className="mk-focus group flex items-start justify-between gap-2.5 rounded-xl border mk-hairline px-3.5 py-3 h-full transition-colors hover:border-[var(--mk-hairline-strong)] hover:bg-[var(--mk-surface)]"
                >
                  <span className="flex items-start gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                      style={{ background: 'var(--mk-accent)' }}
                    />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-snug mk-link">{link.label}</span>
                      <span className="block text-xs leading-snug mt-0.5" style={{ color: 'var(--mk-ink-muted)' }}>
                        {link.hint}
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight
                    size={14}
                    className="shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ color: 'var(--mk-ink-faint)' }}
                    aria-hidden="true"
                  />
                </MarketingLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
