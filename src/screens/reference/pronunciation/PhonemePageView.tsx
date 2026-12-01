import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import { startPractisingFree } from '../../../components/marketing/startPractisingFree';
import {
  PRONUNCIATION_CATEGORIES,
  PRONUNCIATION_HUB_PATH,
  getPhonemeBySlug,
  getPronunciationSeo,
  pronunciationSoundPath,
} from '../../../data/reference/pronunciation';
import type { PhonemeEntry } from '../../../data/reference/pronunciation/types';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { EarCheck } from './EarCheck';
import { MouthDiagram } from './MouthDiagram';
import { SpeakButton } from './SpeakButton';

/**
 * `/pronunciation/:sound` leaf view. Router-free so it prerenders directly at build time.
 */
export function PhonemePageView({ slug }: { slug: string }) {
  const entry = getPhonemeBySlug(slug);
  if (!entry) return <SoundNotFound />;

  const path = pronunciationSoundPath(entry.slug);
  const categoryMeta = PRONUNCIATION_CATEGORIES.find((c) => c.id === entry.category);
  const related = entry.relatedSlugs
    .map((s) => getPhonemeBySlug(s))
    .filter((item): item is PhonemeEntry => item !== undefined);

  return (
    <MarketingLayout
      route={path}
      seo={getPronunciationSeo(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Pronunciation Encyclopedia', href: PRONUNCIATION_HUB_PATH },
        { label: `${entry.ipa} (${entry.keyWord.fr})` },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>
            French pronunciation · {categoryMeta?.title ?? 'IPA sound'}
          </Eyebrow>
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <span
              className="font-display text-4xl md:text-5xl font-bold px-4 py-1.5 rounded-2xl"
              style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
            >
              {entry.ipa}
            </span>
            <h1 className="font-display text-3xl md:text-4xl leading-tight flex-1 min-w-[240px]">
              {entry.title}
            </h1>
          </div>

          <div
            className="rounded-2xl border mk-hairline p-5 md:p-6 flex flex-wrap items-center justify-between gap-4 mb-6"
            style={{ background: 'var(--mk-surface)' }}
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={FAINT}>
                Key example word
              </p>
              <p className="text-2xl font-bold">
                <Fr>{entry.keyWord.fr}</Fr>{' '}
                <span className="text-base font-normal" style={MUTED}>
                  {entry.keyWord.ipa} · “{entry.keyWord.en}”
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SpeakButton text={entry.keyWord.fr} label="Listen" size="md" />
              <SpeakButton text={entry.keyWord.fr} label="Slow (0.6×)" rate={0.62} size="md" variant="subtle" />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border mk-hairline p-4" style={{ background: 'var(--mk-card)' }}>
              <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--mk-accent)' }}>
                Closest English reference
              </p>
              <p className="text-sm leading-relaxed" style={MUTED}>
                {entry.englishApprox}
              </p>
            </div>
            <div className="rounded-xl border mk-hairline p-4" style={{ background: 'var(--mk-card)' }}>
              <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--mk-accent)' }}>
                How your mouth makes it
              </p>
              <p className="text-sm leading-relaxed" style={MUTED}>
                {entry.articulatoryDesc}
              </p>
            </div>
          </div>
        </header>

        <section id="mouth-diagram" aria-labelledby="heading-mouth-diagram">
          <h2 id="heading-mouth-diagram" className="font-display text-2xl mb-3">
            Mouth &amp; articulation position
          </h2>
          <p className="text-base leading-relaxed mb-5" style={MUTED}>
            Check tongue placement, lip shape, and whether air flows through the nasal passage when saying{' '}
            <span className="font-semibold" style={{ color: 'var(--mk-ink)' }}>
              {entry.ipa}
            </span>
            .
          </p>
          <MouthDiagram ipa={entry.ipa} articulation={entry.articulation} />
        </section>

        <section id="spellings" aria-labelledby="heading-spellings">
          <h2 id="heading-spellings" className="font-display text-2xl mb-3">
            Common French spellings
          </h2>
          <p className="text-base leading-relaxed mb-5" style={MUTED}>
            Spot {entry.ipa} in French writing across these letter patterns:
          </p>
          <div className="space-y-4">
            {entry.spellings.map((sp) => (
              <article
                key={sp.spelling}
                className="rounded-2xl border mk-hairline p-5"
                style={{ background: 'var(--mk-surface)' }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <h3 className="text-lg font-semibold">
                    <Fr>{sp.spelling}</Fr>
                  </h3>
                  <span className="text-xs" style={FAINT}>
                    {entry.ipa}
                  </span>
                </div>
                <p className="text-sm leading-relaxed mb-4" style={MUTED}>
                  {sp.positionNote}
                </p>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {sp.examples.map((ex) => (
                    <li
                      key={ex.word}
                      className="rounded-xl border mk-hairline px-3.5 py-2.5 flex items-center justify-between gap-3"
                      style={{ background: 'var(--mk-card)' }}
                    >
                      <div>
                        <p className="text-base font-semibold">
                          <Fr>{ex.word}</Fr>
                        </p>
                        <p className="text-xs" style={MUTED}>
                          {ex.ipa} · {ex.gloss}
                        </p>
                      </div>
                      <SpeakButton text={ex.word} label="Play" variant="subtle" />
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="learner-traps" aria-labelledby="heading-learner-traps">
          <h2 id="heading-learner-traps" className="font-display text-2xl mb-3">
            Common learner traps
          </h2>
          <ul className="space-y-3">
            {entry.learnerTraps.map((item) => (
              <li
                key={item.trap}
                className="rounded-2xl border mk-hairline p-5"
                style={{ background: 'var(--mk-surface)' }}
              >
                <p className="text-sm font-semibold mb-1.5" style={{ color: 'var(--mk-bad)' }}>
                  Watch out: {item.trap}
                </p>
                <p className="text-sm leading-relaxed" style={MUTED}>
                  <span className="font-semibold" style={{ color: 'var(--mk-good)' }}>
                    Fix:{' '}
                  </span>
                  {item.fix}
                </p>
                {item.exampleFr && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Fr className="text-sm font-semibold">{item.exampleFr}</Fr>
                    <SpeakButton text={item.exampleFr} label="Hear example" variant="subtle" />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section id="minimal-pairs" aria-labelledby="heading-minimal-pairs">
          <h2 id="heading-minimal-pairs" className="font-display text-2xl mb-3">
            Minimal pairs
          </h2>
          <p className="text-base leading-relaxed mb-5" style={MUTED}>
            One small change in tongue position, lip rounding, or voicing changes the entire word. Listen side by side:
          </p>

          <div className="space-y-4">
            {entry.minimalPairs.map((pair) => (
              <article
                key={pair.id}
                className="rounded-2xl border mk-hairline p-5"
                style={{ background: 'var(--mk-card)' }}
              >
                <div className="grid gap-3 sm:grid-cols-2 mb-3">
                  <div
                    className="rounded-xl border mk-hairline p-3.5 flex items-center justify-between gap-3"
                    style={{ background: 'var(--mk-surface)' }}
                  >
                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                        Target {entry.ipa}
                      </span>
                      <p className="text-lg font-bold mt-0.5">
                        <Fr>{pair.targetWord}</Fr>
                      </p>
                      <p className="text-xs" style={MUTED}>
                        {pair.targetIpa} · “{pair.targetGloss}”
                      </p>
                    </div>
                    <SpeakButton text={pair.targetWord} label="Play" />
                  </div>

                  <div
                    className="rounded-xl border mk-hairline p-3.5 flex items-center justify-between gap-3"
                    style={{ background: 'var(--mk-surface)' }}
                  >
                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                        Contrast {pair.contrastIpaSymbol}
                      </span>
                      <p className="text-lg font-bold mt-0.5">
                        <Fr>{pair.contrastWord}</Fr>
                      </p>
                      <p className="text-xs" style={MUTED}>
                        {pair.contrastIpa} · “{pair.contrastGloss}”
                      </p>
                    </div>
                    <SpeakButton text={pair.contrastWord} label="Play" />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <p style={MUTED}>{pair.tip}</p>
                  <a href={pronunciationSoundPath(pair.contrastSlug)} className="mk-link text-xs font-semibold shrink-0">
                    Compare {pair.contrastIpaSymbol} guide →
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="ear-check" aria-labelledby="heading-ear-check">
          <h2 id="heading-ear-check" className="font-display text-2xl mb-3">
            Can you hear the difference?
          </h2>
          <p className="text-base leading-relaxed mb-5" style={MUTED}>
            Test your ear before practising out loud. Play the mystery word and identify which sound you heard.
          </p>
          <EarCheck key={entry.slug} ipa={entry.ipa} items={entry.earCheck} />
        </section>

        <section id="sentence" aria-labelledby="heading-sentence">
          <h2 id="heading-sentence" className="font-display text-2xl mb-3">
            Hear {entry.ipa} in a full sentence
          </h2>
          <div
            className="rounded-2xl border mk-hairline p-6 flex flex-wrap items-center justify-between gap-4"
            style={{ background: 'var(--mk-surface)' }}
          >
            <div className="space-y-1 flex-1 min-w-[220px]">
              <Fr as="p" className="text-xl font-semibold">
                {entry.exampleSentence.fr}
              </Fr>
              <p className="text-sm" style={FAINT}>
                {entry.exampleSentence.ipa}
              </p>
              <p className="text-sm" style={MUTED}>
                {entry.exampleSentence.en}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SpeakButton text={entry.exampleSentence.fr} label="Play sentence" size="md" />
              <SpeakButton text={entry.exampleSentence.fr} label="Slow" rate={0.65} size="md" variant="subtle" />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <PracticePanel
            heading={`Practise ${entry.ipa} in the Pronunciation Lab`}
            body={`${entry.labFocusNote} Shadow native pronunciation and record yourself to check your sound.`}
            button="Start practising free"
            cta="pronunciation_page_start"
            to="/learn/sounds"
          />
          <p className="text-sm text-center" style={MUTED}>
            Go straight to{' '}
            <a
              href="/learn/sounds"
              onClick={(e) => {
                e.preventDefault();
                startPractisingFree('pronunciation_page_start', '/learn/sounds');
              }}
              className="mk-link font-semibold"
            >
              Sounds in Learn
            </a>{' '}
            or open the{' '}
            <a
              href="/pronunciation-lab"
              onClick={(e) => {
                e.preventDefault();
                startPractisingFree('pronunciation_page_start', '/pronunciation-lab');
              }}
              className="mk-link font-semibold"
            >
              Pronunciation Lab
            </a>
            .
          </p>
        </section>

        <section aria-labelledby="heading-keep-going">
          <h2 id="heading-keep-going" className="font-display text-2xl mb-4">
            Related sounds &amp; encyclopedia
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((r) => (
              <LinkCard
                key={r.slug}
                href={pronunciationSoundPath(r.slug)}
                title={`${r.ipa} — ${r.keyWord.fr} (${r.keyWord.en})`}
                sub={r.articulation.summaryLabel}
              />
            ))}
            <LinkCard
              href={PRONUNCIATION_HUB_PATH}
              title="All French sounds & liaison guide"
              sub="Back to the Pronunciation Encyclopedia"
            />
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}

function SoundNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center">
        <h1 className="font-display text-3xl mb-4">Sound not found</h1>
        <p className="text-base leading-relaxed mb-6" style={MUTED}>
          There is no pronunciation guide at that address. Browse every French IPA sound on the{' '}
          <a href={PRONUNCIATION_HUB_PATH} className="mk-link">
            Pronunciation Encyclopedia
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
