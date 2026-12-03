import { useMemo, useState } from 'react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  CONNECTOR_CATEGORIES,
  HUB_PATH,
  connectorCategoryPath,
  getConnectorCategory,
  getSeoForPath,
  type ConnectorCategory,
  type ConnectorLevel,
  type ConnectorRegister,
} from '../../../data/reference/connectors';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { AudioSpeakButton } from '../grammar/AudioSpeakButton';
import { UpgradeSentenceWidget } from './UpgradeSentenceWidget';

const LEVEL_FILTERS: readonly ('ALL' | ConnectorLevel)[] = ['ALL', 'A2', 'B1', 'B2'];
const REGISTER_FILTERS: readonly ('ALL' | ConnectorRegister)[] = ['ALL', 'spoken', 'neutral', 'formal'];

const REGISTER_LABELS: Record<ConnectorRegister, string> = {
  spoken: 'Spoken',
  neutral: 'Neutral',
  formal: 'Formal',
};

/** Leaf page for one French connector category at `/connectors/:category`. */
export function ConnectorCategoryScreen({ slug }: { slug: string }) {
  const category = getConnectorCategory(slug);
  const [levelFilter, setLevelFilter] = useState<'ALL' | ConnectorLevel>('ALL');
  const [registerFilter, setRegisterFilter] = useState<'ALL' | ConnectorRegister>('ALL');

  const filteredConnectors = useMemo(() => {
    if (!category) return [];
    return category.connectors.filter((item) => {
      if (levelFilter !== 'ALL' && item.level !== levelFilter) return false;
      if (registerFilter !== 'ALL' && item.register !== registerFilter) return false;
      return true;
    });
  }, [category, levelFilter, registerFilter]);

  if (!category) return <ConnectorCategoryNotFound />;

  const path = connectorCategoryPath(category.slug);
  const related = category.relatedSlugs
    .map((s) => getConnectorCategory(s))
    .filter((c): c is ConnectorCategory => c !== undefined);

  return (
    <MarketingLayout
      route={path}
      seo={getSeoForPath(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Connectors & Opinion Starters', href: HUB_PATH },
        { label: category.title },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Eyebrow>
              Connectors &amp; Opinion Starters · {category.connectors.length} phrases
            </Eyebrow>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-tight">
            {category.title}
          </h1>
          <p className="text-sm font-medium" style={FAINT}>
            <Fr>{category.frTitle}</Fr>
          </p>
          <p className="text-lg leading-relaxed" style={MUTED}>
            {category.summary}
          </p>

          <div
            className="rounded-2xl border p-5"
            style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
          >
            <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--mk-accent)' }}>
              Fluency tip
            </p>
            <p className="text-base font-medium leading-relaxed" style={{ color: 'var(--mk-ink)' }}>
              {category.examTip}
            </p>
          </div>

          {category.subjunctiveReminder && (
            <div
              className="rounded-2xl border mk-hairline-strong p-5"
              style={{ background: 'var(--mk-surface)' }}
            >
              <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--mk-accent)' }}>
                Subjunctive verb reminder
              </p>
              <p className="text-sm md:text-base leading-relaxed" style={MUTED}>
                {category.subjunctiveReminder}
              </p>
            </div>
          )}
        </header>

        <section id="connectors-list" className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl">
              Phrases &amp; examples ({filteredConnectors.length})
            </h2>
            {(levelFilter !== 'ALL' || registerFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setLevelFilter('ALL');
                  setRegisterFilter('ALL');
                }}
                className="mk-focus text-xs font-semibold mk-link underline"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="mk-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by CEFR level">
              {LEVEL_FILTERS.map((lvl) => {
                const active = levelFilter === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    aria-pressed={active}
                    className="mk-focus rounded-full px-3 py-1 text-xs font-semibold border transition-colors"
                    style={{
                      background: active ? 'var(--mk-accent-strong)' : 'var(--mk-surface)',
                      color: active ? 'var(--mk-accent-ink)' : 'var(--mk-ink-muted)',
                      borderColor: active ? 'var(--mk-accent-strong)' : 'var(--mk-hairline-strong)',
                    }}
                  >
                    {lvl === 'ALL' ? 'All levels' : lvl}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by register">
              {REGISTER_FILTERS.map((reg) => {
                const active = registerFilter === reg;
                return (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setRegisterFilter(reg)}
                    aria-pressed={active}
                    className="mk-focus rounded-full px-3 py-1 text-xs font-medium border transition-colors"
                    style={{
                      background: active ? 'var(--mk-accent-soft)' : 'var(--mk-surface)',
                      color: active ? 'var(--mk-accent)' : 'var(--mk-ink-muted)',
                      borderColor: active ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
                    }}
                  >
                    {reg === 'ALL' ? 'All registers' : REGISTER_LABELS[reg]}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredConnectors.length === 0 ? (
            <div className="mk-card rounded-2xl p-6 text-center space-y-2">
              <p className="text-sm font-medium" style={MUTED}>
                No connectors in this category match that level and register combination.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredConnectors.map((item) => (
                <article key={item.fr} className="mk-card rounded-2xl p-5 md:p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 flex-1 min-w-[200px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xl font-semibold">
                          <Fr>{item.fr}</Fr>
                        </h3>
                        <span
                          className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                          style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
                        >
                          {item.level}
                        </span>
                        <span
                          className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border mk-hairline-strong"
                          style={{ background: 'var(--mk-surface)', color: 'var(--mk-ink-muted)' }}
                        >
                          {REGISTER_LABELS[item.register]}
                        </span>
                        <span
                          className="text-[11px] font-mono px-2.5 py-0.5 rounded-full border mk-hairline"
                          style={{ background: 'var(--mk-surface)', color: 'var(--mk-ink-muted)' }}
                        >
                          {item.grammarNote}
                        </span>
                      </div>
                      <p className="text-sm font-medium" style={MUTED}>
                        {item.en}
                      </p>
                    </div>

                    <div className="shrink-0">
                      <AudioSpeakButton text={item.fr} label="Hear phrase" compact />
                    </div>
                  </div>

                  <div
                    className="rounded-xl border mk-hairline p-4 space-y-2"
                    style={{ background: 'var(--mk-surface)' }}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <p className="text-base font-medium leading-relaxed flex-1 min-w-[220px]">
                        <Fr>{item.exampleFr}</Fr>
                      </p>
                      <div className="flex items-center gap-2 shrink-0">
                        <AudioSpeakButton text={item.exampleFr} label="Listen" compact />
                        <AudioSpeakButton text={item.exampleFr} label="0.75x" rate={0.72} compact />
                      </div>
                    </div>
                    <p className="text-sm leading-relaxed" style={MUTED}>
                      {item.exampleEn}
                    </p>
                  </div>

                  {item.subjunctiveTip && (
                    <p className="text-xs leading-relaxed pt-1 border-t mk-hairline" style={FAINT}>
                      {item.subjunctiveTip}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="upgrade-sentences" className="space-y-4">
          <h2 className="font-display text-2xl">Upgrade this sentence</h2>
          <UpgradeSentenceWidget upgrades={category.upgrades} categoryTitle={category.title} />
        </section>

        <PracticePanel
          heading={`Practise ${category.title.toLowerCase()} out loud`}
          body="Speak freely to an AI French coach and get instant feedback on your connectors, sentence flow, and grammar. Free to start, no card needed."
          button="Start practising free"
          cta="grammar_page_start"
          to="/learn"
        />

        <section id="related" className="space-y-4">
          <h2 className="font-display text-2xl">Keep going</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((rel) => (
              <LinkCard
                key={rel.slug}
                href={connectorCategoryPath(rel.slug)}
                title={rel.title}
                sub={`${rel.connectors.length} phrases · ${rel.summary}`}
              />
            ))}
            <LinkCard
              href={HUB_PATH}
              title={`All ${CONNECTOR_CATEGORIES.length} connector categories`}
              sub="Browse French Connectors & Opinion Starters by level or register"
            />
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}

function ConnectorCategoryNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl">Connector category not found</h1>
        <p className="text-base leading-relaxed" style={MUTED}>
          There is no connector category at that address. Browse all {CONNECTOR_CATEGORIES.length} categories in{' '}
          <a href={HUB_PATH} className="mk-link underline">
            French Connectors &amp; Opinion Starters
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
