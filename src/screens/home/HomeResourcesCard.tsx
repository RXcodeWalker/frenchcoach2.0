import { useMemo, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, BookOpen, ChevronRight } from 'lucide-react';
import { fadeUp } from '../../components/motion/variants';
import { HOME_ESSENTIAL_RESOURCE_HREFS, RESOURCE_ITEMS } from '../../features/resources/resourcesCatalog';
import { getRecentResources, recordRecentResource } from '../../services/resources/recentResources';

interface Props {
  onOpenPath: (path: string) => void;
  compact?: boolean;
}

/**
 * Compact Home card giving signed-in learners 1-click access to the study
 * guides, reference library, and welcome overview that live on the signed-out
 * landing page. Uses recessed/neutral surfaces so HeroMission stays the sole primary.
 */
export function HomeResourcesCard({ onOpenPath, compact = false }: Props) {
  const [recent] = useState(() => getRecentResources());

  const quickItems = useMemo(() => {
    const chosen: { href: string; label: string; tag: string; hue: number; Icon: typeof BookOpen }[] = [];
    const seen = new Set<string>();

    for (const r of recent.slice(0, 2)) {
      const match = RESOURCE_ITEMS.find((item) => item.href === r.path);
      seen.add(r.path);
      chosen.push({
        href: r.path,
        label: match?.shortLabel ?? match?.label ?? r.title,
        tag: 'Recent',
        hue: match?.hue ?? 270,
        Icon: match?.Icon ?? BookOpen,
      });
    }

    for (const href of HOME_ESSENTIAL_RESOURCE_HREFS) {
      if (chosen.length >= (compact ? 4 : 6)) break;
      if (seen.has(href)) continue;
      const item = RESOURCE_ITEMS.find((entry) => entry.href === href);
      if (!item) continue;
      seen.add(href);
      chosen.push({
        href: item.href,
        label: item.shortLabel ?? item.label,
        tag: item.groupLabel,
        hue: item.hue,
        Icon: item.Icon,
      });
    }

    return chosen;
  }, [recent, compact]);

  const handleOpen = (href: string, label: string, tag: string) => {
    recordRecentResource({ path: href, title: label, group: tag === 'Recent' ? undefined : tag });
    onOpenPath(href);
  };

  return (
    <motion.section
      variants={fadeUp}
      aria-labelledby="home-resources-heading"
      data-testid="home-resources-card"
      className="flex flex-col gap-2.5"
    >
      <div className="flex items-baseline justify-between gap-3 px-1">
        <h2 id="home-resources-heading" className="text-eyebrow uppercase text-ink-subtle">
          Guides &amp; Reference Library
        </h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenPath('/welcome')}
            className="text-caption font-medium text-ink-subtle transition-colors hover:text-ink"
          >
            Welcome page
          </button>
          <button
            type="button"
            onClick={() => onOpenPath('/resources')}
            data-testid="home-resources-all"
            className="inline-flex items-center gap-1 text-caption font-semibold text-action-text transition-opacity hover:opacity-80"
          >
            <span>All {RESOURCE_ITEMS.length}</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {quickItems.map((item) => {
          const Icon = item.Icon;
          return (
            <button
              key={item.href}
              type="button"
              onClick={() => handleOpen(item.href, item.label, item.tag)}
              className="group flex items-center gap-3 rounded-card surface-recessed px-3.5 py-2.5 text-left transition-colors duration-state ease-smooth
                hover:bg-[color-mix(in_srgb,var(--ink)_4%,transparent)] active:scale-[.98]"
            >
              <span
                aria-hidden="true"
                className="topic-chip flex h-8 w-8 shrink-0 items-center justify-center rounded-control"
                style={{ '--h': item.hue } as CSSProperties}
              >
                <Icon size={16} strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-semibold text-ink">{item.label}</span>
                <span className="block truncate text-caption text-ink-subtle">{item.tag}</span>
              </span>
              <ChevronRight size={15} aria-hidden="true" className="shrink-0 text-ink-subtle group-hover:text-ink-muted" />
            </button>
          );
        })}
      </div>
    </motion.section>
  );
}
