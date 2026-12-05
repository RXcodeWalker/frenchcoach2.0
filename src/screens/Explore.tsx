import { useState } from 'react';
import type { CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronRight, Lock, WifiOff } from 'lucide-react';
import { FEATURES, CATEGORIES, type FeatureCard } from '../data/features';
import { categoryHue, featureIcon } from '../features/explore/featureVisuals';
import { enter, enterReduced, stagger } from '../components/motion/variants';
import { PageShell } from '../components/layout/PageShell';
import { TopContextBar } from '../components/TopContextBar';
import { Segmented } from '../components/ui/Segmented';
import { ExploreSkillTree } from './explore/ExploreSkillTree';
import { ResourcesCatalogView } from '../features/resources/ResourcesCatalogView';
import { RESOURCE_ITEMS } from '../features/resources/resourcesCatalog';
import { recordRecentResource } from '../services/resources/recentResources';
import { useOnlineStatus } from '../pwa/useOnlineStatus';

/** The "Works offline" filter, offered only while offline. */
const OFFLINE_FILTER = 'offline';
const RESOURCES_FILTER = 'Guides & Library';

type View = 'modes' | 'scenarios' | 'resources';

/**
 * Explore (Design System v2): the hub for every mode outside the five core
 * screens. A Modes/Scenarios/Guides & Library switch, a category filter, then
 * each category's tiles — a lucide icon in a hued chip (`featureVisuals.ts`),
 * the title and one line. Locked tiles are static, never a hover.
 */
export function Explore() {
  // The view lives in the URL (`?view=scenarios` or `?view=resources`) so
  // leaving a scenario or guide can return to the list rather than to Modes.
  const [params, setParams] = useSearchParams();
  const rawView = params.get('view');
  const view: View = rawView === 'scenarios' ? 'scenarios' : rawView === 'resources' ? 'resources' : 'modes';
  const setView = (next: View) => setParams(next === 'modes' ? {} : { view: next }, { replace: true });
  const [category, setCategory] = useState<string>('all');
  const reduced = useReducedMotion();
  const item = reduced ? enterReduced : enter;
  const online = useOnlineStatus();
  // Back online, the offline-only filter falls back to everything.
  const activeCategory = online && category === OFFLINE_FILTER ? 'all' : category;
  const offlineOnly = activeCategory === OFFLINE_FILTER;

  const shown = CATEGORIES.filter(c => activeCategory === 'all' || offlineOnly || c === activeCategory);
  const showResourcesSection = activeCategory === 'all' || offlineOnly || activeCategory === RESOURCES_FILTER;
  const offlineCount = FEATURES.filter(f => !f.locked && f.screen && !f.needsConnection).length;

  return (
    <>
      <TopContextBar title="Explore" subtitle="Every mode, tool and challenge" />
      <PageShell maxWidth="xl" gap={24}>
        <motion.div variants={item} className="w-full max-w-[460px]">
          <Segmented<View>
            label="Explore view"
            value={view}
            onChange={setView}
            options={[
              { id: 'modes', label: 'Modes' },
              { id: 'scenarios', label: 'Scenarios' },
              { id: 'resources', label: 'Guides & Library' },
            ]}
          />
        </motion.div>

        {view === 'modes' ? (
          <>
            <motion.div variants={item} role="group" aria-label="Filter by category" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-none md:mx-0 md:flex-wrap md:px-0">
              {[...(online ? [] : [OFFLINE_FILTER]), 'all', ...CATEGORIES, RESOURCES_FILTER].map(c => (
                <FilterChip key={c} on={activeCategory === c} onClick={() => setCategory(c)}>
                  {c === 'all' ? 'All' : c === OFFLINE_FILTER ? 'Works offline' : c}
                </FilterChip>
              ))}
            </motion.div>

            {!online && (
              <motion.p variants={item} role="status" className="flex items-start gap-2 text-body-s text-ink-muted">
                <WifiOff size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                You’re offline: {offlineCount} modes still work. The rest need a connection.
              </motion.p>
            )}

            <motion.div key={activeCategory} className="flex flex-col gap-8" variants={stagger} initial="hidden" animate="show">
              {shown.map(c => {
                const features = FEATURES
                  .filter(f => f.category === c && (!offlineOnly || (!f.locked && f.screen && !f.needsConnection)))
                  .sort((a, b) => Number(a.locked) - Number(b.locked));
                if (features.length === 0) return null;
                const open = features.filter(f => !f.locked).length;
                return (
                  <motion.section key={c} variants={item} aria-labelledby={`explore-${c}`} className="flex flex-col gap-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <h2 id={`explore-${c}`} className="text-section text-ink">{c}</h2>
                      <span className="text-caption text-ink-subtle">{open} of {features.length} open</span>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {features.map(f => <FeatureTile key={f.id} feature={f} unavailable={!online && !!f.needsConnection} />)}
                    </div>
                  </motion.section>
                );
              })}

              {showResourcesSection && (
                <ExploreResourcesSection onOpenAll={() => setView('resources')} />
              )}
            </motion.div>
          </>
        ) : view === 'scenarios' ? (
          <motion.div variants={item}>
            <ExploreSkillTree />
          </motion.div>
        ) : (
          <motion.div variants={item}>
            <ResourcesCatalogView embedded />
          </motion.div>
        )}
      </PageShell>
    </>
  );
}

function FilterChip({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`h-9 shrink-0 rounded-pill border px-3.5 text-label transition-colors duration-state ease-smooth active:scale-[.97]
        ${on ? 'border-action bg-action-soft text-action-text' : 'border-hairline bg-surface text-ink-muted hover:border-hairline-strong hover:text-ink'}`}
    >
      {children}
    </button>
  );
}

function FeatureTile({ feature, unavailable = false }: { feature: FeatureCard; unavailable?: boolean }) {
  const navigate = useNavigate();
  const Icon = featureIcon(feature.id);

  const chip = feature.locked || unavailable ? (
    <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-surface-recessed text-ink-subtle">
      {unavailable && !feature.locked ? <WifiOff size={18} strokeWidth={1.75} /> : <Lock size={18} strokeWidth={1.75} />}
    </span>
  ) : (
    <span
      aria-hidden="true"
      className="topic-chip flex h-10 w-10 shrink-0 items-center justify-center rounded-control"
      style={{ '--h': categoryHue(feature.category) } as CSSProperties}
    >
      <Icon size={20} strokeWidth={1.75} />
    </span>
  );

  const body = (
    <>
      {chip}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span className={`truncate text-[15px] font-semibold leading-snug ${feature.locked || unavailable ? 'text-ink-muted' : 'text-ink'}`}>
            {feature.title}
          </span>
          {feature.badge && !feature.locked && (
            <span className="shrink-0 rounded-pill bg-action-soft px-2 py-0.5 text-caption font-semibold text-action-text">{feature.badge}</span>
          )}
        </span>
        <span className="text-body-s text-ink-muted">{feature.description}</span>
        {feature.locked && <span className="mt-1 text-caption text-ink-subtle">Coming soon</span>}
        {unavailable && !feature.locked && <span className="mt-1 text-caption text-ink-subtle">Needs a connection</span>}
      </span>
    </>
  );

  if (feature.locked || !feature.screen || unavailable) {
    return <div className="flex items-start gap-3 rounded-card surface-recessed p-4">{body}</div>;
  }

  const go = () => {
    const path = feature.screen === 'home' ? '/' : `/${feature.screen}`;
    navigate(path + (feature.tab ? `?tab=${feature.tab}` : ''));
  };

  return (
    <button
      type="button"
      onClick={go}
      data-testid={`explore-${feature.id}`}
      className="group flex items-start gap-3 rounded-card surface p-4 text-left transition-[background-color,border-color,transform] duration-state ease-smooth
        hover:border-hairline-strong hover:bg-[color-mix(in_srgb,var(--ink)_2%,transparent)] active:scale-[.97]"
    >
      {body}
      <ChevronRight size={16} aria-hidden="true" className="mt-3 shrink-0 text-ink-subtle transition-colors duration-state group-hover:text-ink-muted" />
    </button>
  );
}

function ExploreResourcesSection({ onOpenAll }: { onOpenAll: () => void }) {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const item = reduced ? enterReduced : enter;

  return (
    <motion.section variants={item} aria-labelledby="explore-resources-section" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="explore-resources-section" className="text-section text-ink">Guides &amp; Reference Library</h2>
        <button
          type="button"
          onClick={onOpenAll}
          className="text-caption font-semibold text-action-text transition-opacity hover:opacity-80"
        >
          Search all {RESOURCE_ITEMS.length}
        </button>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {RESOURCE_ITEMS.map((res) => {
          const Icon = res.Icon;
          return (
            <button
              key={res.id}
              type="button"
              onClick={() => {
                recordRecentResource({ path: res.href, title: res.label, group: res.groupLabel });
                navigate(res.href);
              }}
              data-testid={`explore-resource-${res.id}`}
              className="group flex items-start gap-3 rounded-card surface p-4 text-left transition-[background-color,border-color,transform] duration-state ease-smooth
                hover:border-hairline-strong hover:bg-[color-mix(in_srgb,var(--ink)_2%,transparent)] active:scale-[.97]"
            >
              <span
                aria-hidden="true"
                className="topic-chip flex h-10 w-10 shrink-0 items-center justify-center rounded-control"
                style={{ '--h': res.hue } as CSSProperties}
              >
                <Icon size={20} strokeWidth={1.75} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[15px] font-semibold leading-snug text-ink">{res.label}</span>
                <span className="text-body-s text-ink-muted">{res.hint}</span>
              </span>
              <ChevronRight size={16} aria-hidden="true" className="mt-3 shrink-0 text-ink-subtle transition-colors duration-state group-hover:text-ink-muted" />
            </button>
          );
        })}
      </div>
    </motion.section>
  );
}
