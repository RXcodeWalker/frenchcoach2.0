import { AlertTriangle } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  HUB_PATH,
  SPELLING_CATEGORY_BY_ID,
  SPELLING_RULES,
  getSeoForPath,
  getSpellingRule,
  spellingPath,
  type SpellingRule,
} from '../../../data/reference/spelling';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { AudioSpeakButton } from '../grammar/AudioSpeakButton';
import { SpellingDrill } from './SpellingDrill';

/** Leaf page for one French spelling rule at `/spelling/:rule`. */
export function SpellingRuleScreen({ slug }: { slug: string }) {
  const rule = getSpellingRule(slug);
  if (!rule) return <SpellingNotFound />;

  const path = spellingPath(rule.slug);
  const category = SPELLING_CATEGORY_BY_ID[rule.category];
  const related = rule.relatedSlugs
    .map((s) => getSpellingRule(s))
    .filter((r): r is SpellingRule => r !== undefined);

  return (
    <MarketingLayout
      route={path}
      seo={getSeoForPath(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Spelling, Accents & Silent-Letter Guide', href: HUB_PATH },
        { label: rule.title },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Eyebrow>{category.title}</Eyebrow>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-tight">
            {rule.title}
          </h1>
          <p className="text-sm font-medium" style={FAINT}>
            <Fr>{rule.frTitle}</Fr>
          </p>
          <p className="text-lg leading-relaxed" style={MUTED}>
            {rule.summary}
          </p>

          <div
            className="rounded-2xl border p-5"
            style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
          >
            <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--mk-accent)' }}>
              Core pattern
            </p>
            <p className="text-base font-semibold leading-relaxed" style={{ color: 'var(--mk-ink)' }}>
              {rule.pattern}
            </p>
          </div>
        </header>

        <section id="explanation" className="space-y-4">
          <h2 className="font-display text-2xl">How the rule works</h2>
          <p className="text-base leading-relaxed" style={MUTED}>
            {rule.explanation}
          </p>
        </section>

        <section id="contrasts" className="space-y-4">
          <h2 className="font-display text-2xl">Side-by-side contrast &amp; audio</h2>
          <div className="space-y-4">
            {rule.contrasts.map((row) => (
              <article key={`${row.leftForm}-${row.rightForm}`} className="mk-card rounded-2xl p-5 md:p-6 space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div
                    className="rounded-xl border mk-hairline p-4 space-y-2.5"
                    style={{ background: 'var(--mk-surface)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                        {row.leftForm}
                      </span>
                      <span className="text-xs font-mono" style={FAINT}>
                        {row.leftIpa}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-base font-semibold leading-snug">
                        <Fr>{row.leftExample}</Fr>
                      </p>
                      <AudioSpeakButton text={row.leftExample} label="Listen" compact />
                    </div>
                    <p className="text-sm" style={MUTED}>
                      {row.leftMeaning}
                    </p>
                  </div>

                  <div
                    className="rounded-xl border mk-hairline p-4 space-y-2.5"
                    style={{ background: 'var(--mk-surface)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                        {row.rightForm}
                      </span>
                      <span className="text-xs font-mono" style={FAINT}>
                        {row.rightIpa}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-base font-semibold leading-snug">
                        <Fr>{row.rightExample}</Fr>
                      </p>
                      <AudioSpeakButton text={row.rightExample} label="Listen" compact />
                    </div>
                    <p className="text-sm" style={MUTED}>
                      {row.rightMeaning}
                    </p>
                  </div>
                </div>

                {row.note && (
                  <p className="text-xs leading-relaxed pt-2 border-t mk-hairline" style={FAINT}>
                    {row.note}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>

        <section id="traps" className="space-y-4">
          <h2 className="font-display text-2xl">Common traps &amp; exceptions</h2>
          <div
            className="rounded-2xl border mk-hairline p-5 md:p-6 space-y-4"
            style={{ background: 'var(--mk-surface)' }}
          >
            {rule.traps.map((trap) => (
              <div key={trap.wrongOrTrap} className="space-y-1.5 border-b mk-hairline last:border-b-0 pb-3.5 last:pb-0">
                <div className="flex items-start gap-2">
                  <AlertTriangle
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: 'var(--mk-accent)' }}
                    aria-hidden="true"
                  />
                  <p className="text-sm font-semibold">{trap.wrongOrTrap}</p>
                </div>
                <p className="text-sm pl-6">
                  <span className="font-semibold" style={{ color: 'var(--mk-good)' }}>
                    Use instead:
                  </span>{' '}
                  <Fr>{trap.correction}</Fr>
                </p>
                <p className="text-xs pl-6 leading-relaxed" style={MUTED}>
                  {trap.why}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="drill" className="space-y-4">
          <h2 className="font-display text-2xl">Pick the right spelling</h2>
          <SpellingDrill questions={rule.drill} />
        </section>

        <PracticePanel
          heading={`Practise ${rule.title.split('(')[0].trim()} in spoken French`}
          body="Speak freely to an AI French coach and get instant feedback on your pronunciation, grammar, and word choice. Free to start, no card needed."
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
                href={spellingPath(rel.slug)}
                title={rel.title}
                sub={rel.summary}
              />
            ))}
            <LinkCard
              href={HUB_PATH}
              title={`All ${SPELLING_RULES.length} spelling & accent guides`}
              sub="Browse the French Spelling, Accents & Silent-Letter Guide by category"
            />
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}

function SpellingNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl">Spelling guide not found</h1>
        <p className="text-base leading-relaxed" style={MUTED}>
          There is no spelling guide at that address. Browse all {SPELLING_RULES.length} guides in the{' '}
          <a href={HUB_PATH} className="mk-link underline">
            French Spelling, Accents &amp; Silent-Letter Guide
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
