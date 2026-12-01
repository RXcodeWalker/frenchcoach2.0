import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import { startPractisingFree } from '../../../components/marketing/startPractisingFree';
import {
  LIAISON_SILENT_RULES,
  PHONEMES,
  PRONUNCIATION_CATEGORIES,
  PRONUNCIATION_HUB_PATH,
  PRONUNCIATION_HUB_SEO,
  getPhonemesByCategory,
  pronunciationSoundPath,
} from '../../../data/reference/pronunciation';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { SpeakButton } from './SpeakButton';

/**
 * `/pronunciation` — Pronunciation Encyclopedia hub covering Oral Vowels,
 * Nasal Vowels, Semi-Vowels, Consonants, and Liaison & Silent Letters.
 */
export function PronunciationHub() {
  return (
    <MarketingLayout
      route={PRONUNCIATION_HUB_PATH}
      seo={PRONUNCIATION_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Pronunciation Encyclopedia' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>Pronunciation encyclopedia</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            Every French sound, mouth diagram and minimal pair
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            All {PHONEMES.length} French IPA sounds organised by how your mouth makes them—plus liaison and silent-letter
            rules. Click any sound for a vocal-tract diagram, common spellings, learner traps, audio minimal pairs, and
            an ear check.
          </p>

          <nav aria-label="Sound categories" className="mt-6 flex flex-wrap gap-2">
            {PRONUNCIATION_CATEGORIES.map((cat) => (
              <a
                key={cat.id}
                href={`#${cat.id}`}
                className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-xs font-semibold hover:border-[var(--mk-accent)] transition-colors"
              >
                {cat.title}
              </a>
            ))}
            <a
              href="#liaison-silent"
              className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-xs font-semibold hover:border-[var(--mk-accent)] transition-colors"
            >
              Liaison &amp; Silent Letters
            </a>
          </nav>
        </header>

        {PRONUNCIATION_CATEGORIES.map((category) => {
          const items = getPhonemesByCategory(category.id);
          return (
            <section key={category.id} id={category.id} aria-labelledby={`heading-${category.id}`}>
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
                  {category.subtitle}
                </p>
                <h2 id={`heading-${category.id}`} className="font-display text-2xl md:text-3xl mb-2">
                  {category.title}
                </h2>
                <p className="text-base leading-relaxed max-w-3xl" style={MUTED}>
                  {category.description}
                </p>
              </div>

              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((sound) => (
                  <li
                    key={sound.slug}
                    className="rounded-2xl border mk-hairline p-4 flex flex-col justify-between gap-3"
                    style={{ background: 'var(--mk-surface)' }}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <a
                          href={pronunciationSoundPath(sound.slug)}
                          className="mk-link mk-focus inline-flex items-baseline gap-2"
                        >
                          <span
                            className="font-display text-2xl font-bold px-2.5 py-0.5 rounded-lg"
                            style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
                          >
                            {sound.ipa}
                          </span>
                          <span className="text-sm font-semibold">
                            <Fr>{sound.keyWord.fr}</Fr>
                          </span>
                        </a>
                        <SpeakButton text={sound.keyWord.fr} label="Play" />
                      </div>
                      <p className="text-sm font-medium mb-1">{sound.shortLabel}</p>
                      <p className="text-xs leading-relaxed" style={FAINT}>
                        {sound.articulation.summaryLabel}
                      </p>
                    </div>

                    <div className="pt-2 border-t mk-hairline flex items-center justify-between text-xs">
                      <span style={MUTED}>
                        {sound.keyWord.ipa} · “{sound.keyWord.en}”
                      </span>
                      <a
                        href={pronunciationSoundPath(sound.slug)}
                        className="mk-link mk-focus font-semibold"
                        style={{ color: 'var(--mk-accent)' }}
                      >
                        Open guide →
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        <section id="liaison-silent" aria-labelledby="heading-liaison-silent">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
              Connected speech &amp; spelling-to-sound
            </p>
            <h2 id="heading-liaison-silent" className="font-display text-2xl md:text-3xl mb-2">
              Liaison &amp; Silent Letters
            </h2>
            <p className="text-base leading-relaxed max-w-3xl" style={MUTED}>
              French pronunciation depends on knowing which final consonants stay silent, which wake up before a vowel
              (liaison), and when an initial “h” allows or blocks linking.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {LIAISON_SILENT_RULES.map((rule) => (
              <article
                key={rule.id}
                className="rounded-2xl border mk-hairline p-5 md:p-6 flex flex-col justify-between gap-4"
                style={{ background: 'var(--mk-card)' }}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span
                      className="text-xs font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full"
                      style={{
                        background:
                          rule.kind === 'forbidden'
                            ? 'color-mix(in srgb, var(--mk-bad) 14%, transparent)'
                            : 'var(--mk-accent-soft)',
                        color: rule.kind === 'forbidden' ? 'var(--mk-bad)' : 'var(--mk-accent)',
                      }}
                    >
                      {rule.badge}
                    </span>
                    {rule.soundHint && (
                      <span className="text-xs font-medium" style={FAINT}>
                        {rule.soundHint}
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{rule.title}</h3>
                  <p className="text-sm leading-relaxed mb-4" style={MUTED}>
                    {rule.summary}
                  </p>

                  <ul className="space-y-2.5">
                    {rule.examples.map((ex) => (
                      <li
                        key={ex.fr}
                        className="rounded-xl border mk-hairline p-3 flex items-start justify-between gap-3"
                        style={{ background: 'var(--mk-surface)' }}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">
                            <Fr>{ex.fr}</Fr>{' '}
                            <span className="font-normal text-xs" style={FAINT}>
                              {ex.ipa} · {ex.en}
                            </span>
                          </p>
                          <p className="text-xs mt-0.5" style={MUTED}>
                            {ex.note}
                          </p>
                        </div>
                        <SpeakButton text={ex.fr} label="Play" variant="subtle" />
                      </li>
                    ))}
                  </ul>
                </div>

                {rule.linkedSoundSlug && (
                  <div className="pt-2 border-t mk-hairline text-xs">
                    <a href={pronunciationSoundPath(rule.linkedSoundSlug)} className="mk-link font-semibold">
                      Explore the {rule.linkedSoundSlug} sound guide →
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <PracticePanel
            heading="Train your French sounds out loud"
            body="Open the Pronunciation Lab to shadow native speakers, test tricky sound pairs, and get feedback on your accent. Free to start, no card needed."
            button="Start practising free"
            cta="pronunciation_hub_start"
            to="/learn/sounds"
          />
          <p className="text-sm text-center" style={MUTED}>
            Want direct lab practice? Jump to{' '}
            <a
              href="/learn/sounds"
              onClick={(e) => {
                e.preventDefault();
                startPractisingFree('pronunciation_hub_start', '/learn/sounds');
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
                startPractisingFree('pronunciation_hub_start', '/pronunciation-lab');
              }}
              className="mk-link font-semibold"
            >
              Pronunciation Lab
            </a>
            .
          </p>
        </section>
      </div>
    </MarketingLayout>
  );
}
