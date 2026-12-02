import { useEffect, useState } from 'react';
import { Globe, Lightbulb, MessageCircle, Volume2 } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  FRANCOPHONE_HUB_PATH,
  francophonePath,
  getFrancophoneMacroArea,
  getFrancophoneRegion,
  getFrancophoneSeo,
  type FrancophoneRegion,
} from '../../../data/reference/francophone';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { speakFrench, stopFrenchAudio } from './speech';

export function FrancophonePageView({ slug }: { slug: string }) {
  const region: FrancophoneRegion | undefined = getFrancophoneRegion(slug);
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);

  useEffect(() => {
    setActiveAudioKey(null);
    return () => {
      stopFrenchAudio();
    };
  }, [slug]);

  if (!region) return <FrancophoneNotFound />;

  const macroArea = getFrancophoneMacroArea(region.macroArea);
  const path = francophonePath(region.slug);
  const related = region.related
    .map((s) => getFrancophoneRegion(s))
    .filter((r): r is FrancophoneRegion => r !== undefined);

  const playAudio = async (key: string, text: string) => {
    setActiveAudioKey(key);
    await speakFrench(text);
    setActiveAudioKey((prev) => (prev === key ? null : prev));
  };

  return (
    <MarketingLayout
      route={path}
      seo={getFrancophoneSeo(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Francophone Varieties', href: FRANCOPHONE_HUB_PATH },
        { label: region.name },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <div className="flex items-center gap-3">
            <span
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl border mk-hairline-strong shrink-0"
              style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
              aria-hidden="true"
            >
              <Globe size={22} />
            </span>
            <div>
              <Eyebrow>
                {macroArea.label} · {region.speakerEstimate}
              </Eyebrow>
              <p className="text-sm font-medium -mt-2" style={MUTED}>
                <Fr>{region.frName}</Fr>
              </p>
            </div>
          </div>

          <h1 className="font-display text-4xl md:text-5xl leading-tight">{region.name}</h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            {region.tagline}.
          </p>
          <p className="text-xs font-medium" style={FAINT}>
            Key areas: {region.countries.join(' · ')}
          </p>
        </header>

        <section id="overview" className="space-y-4">
          <h2 className="font-display text-2xl">Overview &amp; linguistic profile</h2>
          {region.overview.map((paragraph, idx) => (
            <p key={idx} className="text-base leading-relaxed" style={MUTED}>
              {paragraph}
            </p>
          ))}

          <div
            className="rounded-2xl border mk-hairline p-5 space-y-4 mt-4"
            style={{ background: 'var(--mk-surface)' }}
          >
            <div>
              <h3 className="font-display text-lg mb-1">Languages in contact</h3>
              <p className="text-sm" style={MUTED}>
                {region.linguisticProfile.contactLanguages.join(' · ')}
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg mb-1.5">Defining linguistic traits</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm" style={MUTED}>
                {region.linguisticProfile.keyTraits.map((trait) => (
                  <li key={trait}>{trait}</li>
                ))}
              </ul>
            </div>
            <div className="pt-3 border-t mk-hairline">
              <h3 className="font-display text-lg mb-1">Mutual intelligibility</h3>
              <p className="text-sm leading-relaxed" style={MUTED}>
                {region.linguisticProfile.mutualIntelligibility}
              </p>
            </div>
          </div>
        </section>

        <section id="vocabulary-comparison" className="space-y-4">
          <div>
            <h2 className="font-display text-2xl">Regional vs. Metropolitan Standard French</h2>
            <p className="text-sm mt-1" style={FAINT}>
              Compare everyday regional expressions with Metropolitan Standard French and tap any speaker button to hear
              them pronounced.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border mk-hairline" style={{ background: 'var(--mk-card)' }}>
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b mk-hairline" style={{ background: 'var(--mk-surface)' }}>
                  <th scope="col" className="py-3.5 px-4 font-semibold">
                    Regional French
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-semibold">
                    Metropolitan Standard
                  </th>
                  <th scope="col" className="py-3.5 px-4 font-semibold">
                    English &amp; usage
                  </th>
                </tr>
              </thead>
              <tbody>
                {region.comparisons.map((item, idx) => {
                  const regKey = `comp-reg-${idx}`;
                  const stdKey = `comp-std-${idx}`;
                  return (
                    <tr key={item.regional} className="border-b mk-hairline last:border-b-0 align-top">
                      <td className="py-3.5 px-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Fr className="font-semibold text-base">{item.regional}</Fr>
                            {item.register && (
                              <span
                                className="block text-[11px] font-semibold uppercase tracking-wide mt-0.5"
                                style={FAINT}
                              >
                                {item.register}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => void playAudio(regKey, item.regional)}
                            aria-label={`Pronounce regional expression ${item.regional}`}
                            className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-full border mk-hairline-strong"
                            style={
                              activeAudioKey === regKey
                                ? { borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }
                                : { background: 'var(--mk-surface)' }
                            }
                          >
                            <Volume2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-start justify-between gap-2">
                          <Fr style={MUTED}>{item.standard}</Fr>
                          <button
                            type="button"
                            onClick={() => void playAudio(stdKey, item.standard)}
                            aria-label={`Pronounce standard French ${item.standard}`}
                            className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-full border mk-hairline-strong"
                            style={
                              activeAudioKey === stdKey
                                ? { borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }
                                : { background: 'var(--mk-surface)' }
                            }
                          >
                            <Volume2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium">{item.english}</p>
                        {item.note && (
                          <p className="text-xs mt-1 leading-relaxed" style={FAINT}>
                            {item.note}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section id="pronunciation-grammar" className="space-y-4">
          <h2 className="font-display text-2xl">Pronunciation &amp; grammar notes</h2>
          <div className="grid gap-4">
            {region.pronunciationAndGrammar.map((note, idx) => {
              const audioKey = `note-${idx}`;
              return (
                <article
                  key={note.title}
                  className="rounded-2xl border mk-hairline p-5 space-y-3"
                  style={{ background: 'var(--mk-surface)' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg">{note.title}</h3>
                    <span
                      className="text-[11px] font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full border mk-hairline"
                      style={{ color: 'var(--mk-accent)', background: 'var(--mk-card)' }}
                    >
                      {note.category}
                    </span>
                  </div>
                  <p className="text-sm md:text-base leading-relaxed" style={MUTED}>
                    {note.detail}
                  </p>
                  {note.exampleFr && (
                    <div
                      className="rounded-xl border p-3.5 flex items-start justify-between gap-3"
                      style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
                    >
                      <div>
                        <Fr as="p" className="text-sm md:text-base font-semibold">
                          « {note.exampleFr} »
                        </Fr>
                        {note.exampleEn && (
                          <p className="text-xs md:text-sm mt-0.5" style={MUTED}>
                            {note.exampleEn}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => void playAudio(audioKey, note.exampleFr!)}
                        aria-label={`Listen to example for ${note.title}`}
                        className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border mk-hairline-strong"
                        style={
                          activeAudioKey === audioKey
                            ? { borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }
                            : { background: 'var(--mk-card)' }
                        }
                      >
                        <Volume2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section id="sample-sentences" className="space-y-4">
          <h2 className="font-display text-2xl flex items-center gap-2">
            <MessageCircle size={22} aria-hidden="true" style={{ color: 'var(--mk-accent)' }} />
            Sample sentences in context
          </h2>
          <div className="space-y-4">
            {region.sampleSentences.map((sample, idx) => {
              const regKey = `sample-reg-${idx}`;
              const stdKey = `sample-std-${idx}`;
              return (
                <article key={sample.regionalFr} className="mk-card rounded-2xl p-5 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                    {sample.context}
                  </p>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div
                      className="rounded-xl border mk-hairline p-3.5 flex items-start justify-between gap-3"
                      style={{ background: 'var(--mk-surface)' }}
                    >
                      <div>
                        <span className="block text-[11px] font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
                          Regional French
                        </span>
                        <Fr as="p" className="text-sm md:text-base font-semibold leading-snug">
                          {sample.regionalFr}
                        </Fr>
                      </div>
                      <button
                        type="button"
                        onClick={() => void playAudio(regKey, sample.regionalFr)}
                        aria-label={`Hear regional sentence ${idx + 1}`}
                        className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border mk-hairline-strong"
                        style={
                          activeAudioKey === regKey
                            ? { borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }
                            : { background: 'var(--mk-card)' }
                        }
                      >
                        <Volume2 size={15} aria-hidden="true" />
                      </button>
                    </div>

                    <div
                      className="rounded-xl border mk-hairline p-3.5 flex items-start justify-between gap-3"
                      style={{ background: 'var(--mk-surface)' }}
                    >
                      <div>
                        <span className="block text-[11px] font-semibold uppercase tracking-wide mb-1" style={FAINT}>
                          Metropolitan Standard
                        </span>
                        <Fr as="p" className="text-sm md:text-base leading-snug" style={MUTED}>
                          {sample.standardFr}
                        </Fr>
                      </div>
                      <button
                        type="button"
                        onClick={() => void playAudio(stdKey, sample.standardFr)}
                        aria-label={`Hear standard sentence ${idx + 1}`}
                        className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border mk-hairline-strong"
                        style={
                          activeAudioKey === stdKey
                            ? { borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }
                            : { background: 'var(--mk-card)' }
                        }
                      >
                        <Volume2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm" style={MUTED}>
                    {sample.en}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section id="cultural-notes" className="space-y-4">
          <h2 className="font-display text-2xl flex items-center gap-2">
            <Lightbulb size={22} aria-hidden="true" style={{ color: 'var(--mk-warn)' }} />
            Cultural notes
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {region.culturalNotes.map((note) => (
              <article
                key={note.title}
                className="rounded-2xl border mk-hairline p-5 space-y-2"
                style={{ background: 'var(--mk-surface)' }}
              >
                <h3 className="font-display text-lg">{note.title}</h3>
                <p className="text-sm md:text-base leading-relaxed" style={MUTED}>
                  {note.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section id="related">
          <h2 className="font-display text-2xl mb-4">Keep exploring the Francophone world</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((item) => (
              <LinkCard
                key={item.slug}
                href={francophonePath(item.slug)}
                title={item.name}
                sub={item.summary}
              />
            ))}
            <LinkCard
              href={FRANCOPHONE_HUB_PATH}
              title="All Francophone varieties"
              sub="Return to the Francophone Varieties hub"
            />
          </div>
        </section>

        <PracticePanel
          heading={`Practise speaking & listening for ${region.name}`}
          body="Turn regional vocabulary and cultural insight into confident spoken French with clear feedback on every answer."
          button="Start practising free"
          cta="culture_page_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}

function FrancophoneNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center">
        <h1 className="font-display text-3xl mb-4">Francophone region guide not found</h1>
        <p className="text-base leading-relaxed mb-6" style={MUTED}>
          There is no regional French guide at that address. Browse all varieties in the{' '}
          <a href={FRANCOPHONE_HUB_PATH} className="mk-link">
            Francophone Varieties Hub
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
