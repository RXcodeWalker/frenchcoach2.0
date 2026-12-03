import { useMemo, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, ChevronRight, Clock, Search, Sparkles, X } from 'lucide-react';
import { getSessionHistory, getStats } from '../../services/analytics/analyticsService';
import {
  clearRecentResources,
  getRecentResources,
  recordRecentResource,
  type RecentResource,
} from '../../services/resources/recentResources';
import {
  RESOURCE_GROUPS,
  RESOURCE_ITEMS,
  buildSmartResourcePicks,
  filterResources,
  type ResourceGroupId,
  type ResourceItem,
} from './resourcesCatalog';

type FilterKey = 'all' | ResourceGroupId;

const FILTERS: readonly { id: FilterKey; label: string; count: number }[] = [
  { id: 'all', label: 'All', count: RESOURCE_ITEMS.length },
  ...RESOURCE_GROUPS.map((g) => ({ id: g.id, label: g.shortTitle, count: g.items.length })),
];

interface Props {
  /** True when rendered inside Explore's tab so it skips any redundant header. */
  embedded?: boolean;
}

/**
 * Searchable, categorized catalog of every study guide, model-answer hub, and
 * Reference & Library tool on the site — shared by `/resources` and Explore's
 * "Guides & Library" tab.
 */
export function ResourcesCatalogView({ embedded = false }: Props) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [recent, setRecent] = useState<RecentResource[]>(() => getRecentResources());

  const { weakestTopicKey, recentTopicKey, examCount } = useMemo(() => {
    const stats = getStats();
    const sessions = getSessionHistory();
    const entries = Object.entries(stats.byTopic);
    const weakest = entries.length > 0 ? entries.sort((a, b) => a[1].avg - b[1].avg)[0][0] : null;
    const latestTopicSession = sessions.find((s) => s.mode !== 'exam' && s.topicKey);
    const exams = sessions.filter((s) => s.mode === 'exam').length;
    return {
      weakestTopicKey: weakest,
      recentTopicKey: latestTopicSession?.topicKey ?? null,
      examCount: exams,
    };
  }, []);

  const smartPicks = useMemo(
    () => buildSmartResourcePicks({ weakestTopicKey, recentTopicKey, examCount }),
    [weakestTopicKey, recentTopicKey, examCount],
  );

  const trimmedQuery = query.trim();
  const filtered = useMemo(() => filterResources(query, filter), [query, filter]);

  const visibleGroups = useMemo(() => {
    if (trimmedQuery) return [];
    return RESOURCE_GROUPS.filter((g) => filter === 'all' || g.id === filter);
  }, [filter, trimmedQuery]);

  const openResource = (href: string, title: string, group?: string) => {
    recordRecentResource({ path: href, title, group });
    setRecent(getRecentResources());
    navigate(href);
  };

  const handleClearRecent = () => {
    clearRecentResources();
    setRecent([]);
  };

  const showSmartSections = !trimmedQuery && filter === 'all';

  return (
    <div className="flex flex-col gap-6" data-testid="resources-catalog">
      {!embedded && (
        <div className="flex flex-col gap-1">
          <h2 className="text-h2 text-ink">Free guides &amp; reference library</h2>
          <p className="text-body-s text-ink-muted">
            Every exam guide, model answer, grammar hub, vocabulary list, and quick tool — all available while signed in.
          </p>
        </div>
      )}

      {/* Search + category filters */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides, grammar, verbs, tenses, idioms, tools…"
            aria-label="Search guides and reference library"
            data-testid="resources-search"
            className="h-11 w-full rounded-control border border-hairline-strong bg-surface pl-10 pr-10 text-[15px] text-ink placeholder:text-ink-subtle
              transition-[border-color,box-shadow] duration-state ease-smooth focus:border-focus focus:shadow-[0_0_0_3px_var(--action-soft)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-control text-ink-subtle hover:text-ink"
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter resources by category"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none md:mx-0 md:flex-wrap md:px-0"
        >
          {FILTERS.map((f) => {
            const on = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f.id)}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-pill border px-3.5 text-label transition-colors duration-state ease-smooth active:scale-[.97]
                  ${on ? 'border-action bg-action-soft text-action-text' : 'border-hairline bg-surface text-ink-muted hover:border-hairline-strong hover:text-ink'}`}
              >
                <span>{f.label}</span>
                <span className="font-numeral text-caption opacity-80">{f.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recently viewed (when available & unfiltered) */}
      {showSmartSections && recent.length > 0 && (
        <section aria-labelledby="resources-recent-heading" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h3 id="resources-recent-heading" className="flex items-center gap-1.5 text-section text-ink">
              <Clock size={15} aria-hidden="true" className="text-ink-subtle" />
              Continue reading
            </h3>
            <button
              type="button"
              onClick={handleClearRecent}
              className="text-caption font-medium text-ink-subtle transition-colors hover:text-ink"
            >
              Clear
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => openResource(item.path, item.title, item.group)}
                className="group flex items-center justify-between gap-3 rounded-card surface-recessed px-4 py-3 text-left transition-colors duration-state ease-smooth hover:bg-[color-mix(in_srgb,var(--ink)_4%,transparent)] active:scale-[.98]"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold text-ink">{item.title}</span>
                  {item.group && <span className="block truncate text-caption text-ink-subtle">{item.group}</span>}
                </span>
                <ChevronRight size={15} aria-hidden="true" className="shrink-0 text-ink-subtle group-hover:text-ink-muted" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Smart recommendations */}
      {showSmartSections && smartPicks.length > 0 && (
        <section aria-labelledby="resources-smart-heading" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h3 id="resources-smart-heading" className="flex items-center gap-1.5 text-section text-ink">
              <Sparkles size={15} aria-hidden="true" className="text-action-text" />
              Suggested for your focus
            </h3>
            <span className="text-caption text-ink-subtle">Based on your progress</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {smartPicks.map((pick) => {
              const Icon = pick.Icon;
              return (
                <button
                  key={pick.href}
                  type="button"
                  onClick={() => openResource(pick.href, pick.title, pick.tag)}
                  data-testid={`resource-pick-${pick.href}`}
                  className="group flex items-start gap-3 rounded-card surface p-4 text-left transition-[background-color,border-color,transform] duration-state ease-smooth
                    hover:border-hairline-strong hover:bg-[color-mix(in_srgb,var(--ink)_2%,transparent)] active:scale-[.98]"
                >
                  <span
                    aria-hidden="true"
                    className="topic-chip flex h-10 w-10 shrink-0 items-center justify-center rounded-control"
                    style={{ '--h': pick.hue } as CSSProperties}
                  >
                    <Icon size={19} strokeWidth={1.75} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[15px] font-semibold text-ink">{pick.title}</span>
                      <span className="shrink-0 rounded-pill bg-action-soft px-2 py-0.5 text-caption font-semibold text-action-text">
                        {pick.tag}
                      </span>
                    </span>
                    <span className="text-body-s text-ink-muted">{pick.hint}</span>
                  </span>
                  <ChevronRight size={16} aria-hidden="true" className="mt-3 shrink-0 text-ink-subtle group-hover:text-ink-muted" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Search results mode */}
      {trimmedQuery ? (
        <section aria-label="Search results" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-section text-ink">
              {filtered.length === 0 ? 'No matching resources' : `${filtered.length} result${filtered.length === 1 ? '' : 's'}`}
            </h3>
            {filtered.length > 0 && (
              <span className="text-caption text-ink-subtle">Matching “{trimmedQuery}”</span>
            )}
          </div>
          {filtered.length === 0 ? (
            <div className="rounded-card surface-recessed p-6 text-center">
              <p className="text-body-s text-ink-muted">
                No guides matched “{trimmedQuery}”. Try searching for grammar, verbs, marking, idioms, or tools.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <ResourceTile key={item.id} item={item} onOpen={() => openResource(item.href, item.label, item.groupLabel)} />
              ))}
            </div>
          )}
        </section>
      ) : (
        /* Grouped directory mode */
        <div className="flex flex-col gap-8">
          {visibleGroups.map((group) => (
            <section key={group.id} aria-labelledby={`resources-group-${group.id}`} className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-3">
                <h3 id={`resources-group-${group.id}`} className="text-section text-ink">
                  {group.title}
                </h3>
                <span className="font-numeral text-caption text-ink-subtle">{group.items.length}</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((item) => (
                  <ResourceTile key={item.id} item={item} onOpen={() => openResource(item.href, item.label, group.shortTitle)} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Direct access to the original landing page overview & FAQ */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-card surface-recessed px-4 py-3.5">
        <div className="min-w-0">
          <p className="text-[14px] font-semibold text-ink">Looking for the landing overview, sample report, or FAQ?</p>
          <p className="text-body-s text-ink-muted">Open the welcome page without signing out.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/welcome')}
          data-testid="resources-open-welcome"
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-pill border border-hairline-strong bg-surface px-3.5 text-label text-ink transition-colors duration-state ease-smooth hover:border-action hover:text-action-text"
        >
          <span>Open welcome page</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function ResourceTile({ item, onOpen }: { item: ResourceItem; onOpen: () => void }) {
  const Icon = item.Icon;
  return (
    <button
      type="button"
      onClick={onOpen}
      data-testid={`resource-tile-${item.id}`}
      className="group flex items-start gap-3 rounded-card surface p-4 text-left transition-[background-color,border-color,transform] duration-state ease-smooth
        hover:border-hairline-strong hover:bg-[color-mix(in_srgb,var(--ink)_2%,transparent)] active:scale-[.97]"
    >
      <span
        aria-hidden="true"
        className="topic-chip flex h-10 w-10 shrink-0 items-center justify-center rounded-control"
        style={{ '--h': item.hue } as CSSProperties}
      >
        <Icon size={20} strokeWidth={1.75} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[15px] font-semibold leading-snug text-ink">{item.label}</span>
        <span className="text-body-s text-ink-muted">{item.hint}</span>
      </span>
      <ChevronRight size={16} aria-hidden="true" className="mt-3 shrink-0 text-ink-subtle transition-colors duration-state group-hover:text-ink-muted" />
    </button>
  );
}
