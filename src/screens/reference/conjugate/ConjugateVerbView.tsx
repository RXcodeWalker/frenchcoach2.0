import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  CATEGORY_META,
  CONJUGATE_HUB_PATH,
  TENSE_META,
  TENSE_ORDER,
  conjugateVerbPath,
  getSeoForPath,
  getVerbBySlug,
  type PeriphrasticSummary,
  type TenseConjugation,
  type TenseKey,
  type VerbEntry,
} from '../../../data/reference/conjugate';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { AudioButton } from './AudioButton';
import { HighlightLegend, SegmentedVerbText } from './SegmentedForm';
import { VerbMiniDrill } from './VerbMiniDrill';

function TenseTableCard({
  tenseKey,
  conjugation,
}: {
  tenseKey: TenseKey;
  conjugation: TenseConjugation;
}) {
  const meta = TENSE_META[tenseKey];

  return (
    <article
      id={`tense-${tenseKey}`}
      className="rounded-2xl border mk-hairline p-5 md:p-6 space-y-4"
      style={{ background: 'var(--mk-card)' }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-display text-xl">
            <Fr>{meta.frName}</Fr>{' '}
            <span className="text-base font-normal" style={MUTED}>
              ({meta.enName})
            </span>
          </h3>
          <p className="text-xs mt-1" style={FAINT}>
            {meta.usage}
          </p>
        </div>
      </div>

      {conjugation.forms.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b mk-hairline text-xs uppercase tracking-wide" style={FAINT}>
                <th scope="col" className="py-2 pr-3 font-semibold w-36">
                  Pronoun
                </th>
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Form
                </th>
                <th scope="col" className="py-2 text-right font-semibold w-12">
                  Audio
                </th>
              </tr>
            </thead>
            <tbody>
              {conjugation.forms.map((form) => (
                <tr key={`${tenseKey}-${form.pronoun}`} className="border-b mk-hairline last:border-b-0">
                  <td className="py-2.5 pr-3 text-sm align-middle" style={MUTED}>
                    <Fr>{form.pronoun}</Fr>
                  </td>
                  <td className="py-2.5 pr-3 align-middle">
                    <SegmentedVerbText form={form} />
                  </td>
                  <td className="py-2.5 text-right align-middle">
                    <AudioButton
                      compact
                      text={form.spoken}
                      ariaLabel={`Listen to ${form.spoken}`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm rounded-xl border mk-hairline px-4 py-3" style={{ background: 'var(--mk-surface)', ...MUTED }}>
          {conjugation.note}
        </p>
      )}

      <div
        className="rounded-xl border mk-hairline p-4 flex flex-wrap items-center justify-between gap-3"
        style={{ background: 'var(--mk-surface)' }}
      >
        <div className="space-y-1 flex-1 min-w-[220px]">
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
            Example in {meta.frName}
          </p>
          <Fr as="p" className="text-sm font-medium leading-relaxed">
            {conjugation.example.fr}
          </Fr>
          <p className="text-xs leading-relaxed" style={MUTED}>
            {conjugation.example.en}
          </p>
        </div>
        <AudioButton
          text={conjugation.example.fr}
          label="Hear example"
          ariaLabel={`Listen to ${meta.frName} example: ${conjugation.example.fr}`}
        />
      </div>
    </article>
  );
}

function PeriphrasticCard({
  title,
  subtitle,
  summary,
}: {
  title: string;
  subtitle: string;
  summary: PeriphrasticSummary;
}) {
  return (
    <article
      className="rounded-2xl border mk-hairline p-5 md:p-6 space-y-4"
      style={{ background: 'var(--mk-card)' }}
    >
      <div>
        <h3 className="font-display text-xl">
          <Fr>{title}</Fr>{' '}
          <span className="text-base font-normal" style={MUTED}>
            ({subtitle})
          </span>
        </h3>
        <p className="text-xs font-semibold mt-1" style={{ color: 'var(--mk-accent)' }}>
          Formula: <Fr>{summary.formula}</Fr>
        </p>
      </div>

      <ul className="divide-y divide-[var(--mk-hairline)]">
        {summary.forms.map((f) => (
          <li key={f.pronoun} className="py-2 flex items-center justify-between gap-3">
            <Fr className="text-sm font-medium">{f.display}</Fr>
            <AudioButton
              compact
              text={f.spoken}
              ariaLabel={`Listen to ${f.spoken}`}
            />
          </li>
        ))}
      </ul>

      <div
        className="rounded-xl border mk-hairline p-4 flex flex-wrap items-center justify-between gap-3"
        style={{ background: 'var(--mk-surface)' }}
      >
        <div className="space-y-1 flex-1 min-w-[200px]">
          <Fr as="p" className="text-sm font-medium leading-relaxed">
            {summary.example.fr}
          </Fr>
          <p className="text-xs leading-relaxed" style={MUTED}>
            {summary.example.en}
          </p>
        </div>
        <AudioButton
          text={summary.example.fr}
          label="Hear example"
          ariaLabel={`Listen to ${title} example: ${summary.example.fr}`}
        />
      </div>
    </article>
  );
}

/** Leaf page for a single French verb: /conjugate/:verb */
export function ConjugateVerbView({ slug }: { slug: string }) {
  const verb = getVerbBySlug(slug);
  const [selectedTense, setSelectedTense] = useState<'all' | TenseKey>('all');

  if (!verb) return <VerbNotFound />;

  const path = conjugateVerbPath(verb.slug);
  const categoryMeta = CATEGORY_META[verb.category];
  const relatedVerbs = verb.relatedSlugs
    .map((s) => getVerbBySlug(s))
    .filter((v): v is VerbEntry => v !== undefined);
  const visibleTenses = selectedTense === 'all' ? TENSE_ORDER : [selectedTense];

  return (
    <MarketingLayout
      route={path}
      seo={getSeoForPath(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Conjugator', href: CONJUGATE_HUB_PATH },
        { label: verb.infinitive },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-6">
          <div>
            <Eyebrow>French verb conjugation · {categoryMeta.shortLabel}</Eyebrow>
            <div className="flex flex-wrap items-center gap-4 mb-2">
              <h1 className="font-display text-4xl md:text-5xl leading-tight">
                <Fr>{verb.infinitive}</Fr>
                <span className="font-normal text-2xl md:text-3xl" style={MUTED}>
                  {' '}
                  — {verb.english}
                </span>
              </h1>
              <AudioButton
                text={verb.infinitive}
                label="Hear infinitive"
                ariaLabel={`Listen to infinitive ${verb.infinitive}`}
              />
            </div>
          </div>

          <dl
            className="rounded-2xl border mk-hairline p-5 grid gap-4 sm:grid-cols-2 md:grid-cols-4 text-sm"
            style={{ background: 'var(--mk-card)' }}
          >
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                Auxiliary verb
              </dt>
              <dd className="mt-1 font-semibold">
                <Fr style={{ color: verb.auxiliary === 'être' ? 'var(--mk-good)' : 'var(--mk-ink)' }}>
                  {verb.auxiliary}
                </Fr>
                {verb.auxiliary === 'être' && (
                  <span className="block text-xs font-normal mt-0.5" style={MUTED}>
                    Past participle agrees in gender &amp; number
                  </span>
                )}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                Past participle
              </dt>
              <dd className="mt-1 flex items-center gap-2 font-semibold">
                <Fr>{verb.pastParticiple}</Fr>
                <AudioButton
                  compact
                  text={verb.pastParticipleSpoken}
                  ariaLabel={`Listen to past participle ${verb.pastParticipleSpoken}`}
                />
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                Present participle
              </dt>
              <dd className="mt-1 flex items-center gap-2 font-semibold">
                <Fr>{verb.presentParticiple}</Fr>
                {verb.presentParticiple !== '—' && (
                  <AudioButton
                    compact
                    text={verb.presentParticiple}
                    ariaLabel={`Listen to present participle ${verb.presentParticiple}`}
                  />
                )}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                Group
              </dt>
              <dd className="mt-1 font-semibold">{categoryMeta.shortLabel}</dd>
            </div>
          </dl>

          <div
            className="rounded-xl border-l-4 px-5 py-4 text-sm leading-relaxed"
            style={{
              borderColor: 'var(--mk-accent)',
              background: 'var(--mk-surface)',
              ...MUTED,
            }}
          >
            <strong style={{ color: 'var(--mk-ink)' }}>Pattern &amp; irregular note: </strong>
            {verb.patternNote}
          </div>
        </header>

        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl">Conjugation tables</h2>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter tenses">
              <button
                type="button"
                onClick={() => setSelectedTense('all')}
                aria-pressed={selectedTense === 'all'}
                className="mk-focus rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
                style={{
                  borderColor: selectedTense === 'all' ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
                  background: selectedTense === 'all' ? 'var(--mk-accent-soft)' : 'var(--mk-surface)',
                  color: selectedTense === 'all' ? 'var(--mk-accent)' : 'var(--mk-ink-muted)',
                }}
              >
                All 7 tenses
              </button>
              {TENSE_ORDER.map((tenseKey) => {
                const active = selectedTense === tenseKey;
                return (
                  <button
                    key={tenseKey}
                    type="button"
                    onClick={() => setSelectedTense(tenseKey)}
                    aria-pressed={active}
                    className="mk-focus rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
                    style={{
                      borderColor: active ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
                      background: active ? 'var(--mk-accent-soft)' : 'var(--mk-surface)',
                      color: active ? 'var(--mk-accent)' : 'var(--mk-ink-muted)',
                    }}
                  >
                    <Fr>{TENSE_META[tenseKey].frName}</Fr>
                  </button>
                );
              })}
            </div>
          </div>

          <HighlightLegend />

          <div className="grid gap-5 md:grid-cols-2">
            {visibleTenses.map((tenseKey) => (
              <TenseTableCard
                key={tenseKey}
                tenseKey={tenseKey}
                conjugation={verb.tenses[tenseKey]}
              />
            ))}
          </div>
        </section>

        <section id="periphrastic" className="space-y-4">
          <div>
            <h2 className="font-display text-2xl mb-1">Futur proche &amp; Passé récent</h2>
            <p className="text-sm leading-relaxed" style={MUTED}>
              Two high-frequency everyday structures you can use immediately in conversation without memorising new
              endings for <Fr>{verb.infinitive}</Fr>.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <PeriphrasticCard
              title="Futur proche"
              subtitle="Near future: going to"
              summary={verb.futurProche}
            />
            <PeriphrasticCard
              title="Passé récent"
              subtitle="Recent past: just did"
              summary={verb.passeRecent}
            />
          </div>
        </section>

        <section id="drill" className="space-y-4">
          <div>
            <h2 className="font-display text-2xl mb-1">
              Test yourself on <Fr>{verb.infinitive}</Fr>
            </h2>
            <p className="text-sm leading-relaxed" style={MUTED}>
              Five quick questions across the core tenses to lock in the stems and endings.
            </p>
          </div>
          <VerbMiniDrill verb={verb} />
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl">Related verbs to compare</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {relatedVerbs.map((rel) => (
              <LinkCard
                key={rel.slug}
                href={conjugateVerbPath(rel.slug)}
                title={`${rel.infinitive} (${rel.english})`}
                sub={`${CATEGORY_META[rel.category].shortLabel} · aux: ${rel.auxiliary}`}
              />
            ))}
            <LinkCard
              href={CONJUGATE_HUB_PATH}
              title="All conjugated verbs"
              sub="Search and filter the full French verb directory"
            />
          </div>
        </section>

        <PracticePanel
          heading={`Practise ${verb.infinitive} out loud`}
          body="Use this verb in real speaking questions across present, past, and future tenses — and hear instant feedback."
          button="Start practising free"
          cta="conjugate_page_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}

/** Router wrapper reading :verb from react-router-dom params. */
export function ConjugateRoute() {
  const { verb = '' } = useParams<{ verb: string }>();
  return <ConjugateVerbView slug={verb} />;
}

function VerbNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl">Verb not found</h1>
        <p className="text-base leading-relaxed" style={MUTED}>
          We do not have a conjugation page at that address. Browse every available verb in the{' '}
          <a href={CONJUGATE_HUB_PATH} className="mk-link font-semibold">
            French Conjugator directory
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
