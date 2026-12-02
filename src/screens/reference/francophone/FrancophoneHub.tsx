import { useEffect, useState } from 'react';
import { Globe, Volume2 } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  FRANCOPHONE_HUB_PATH,
  FRANCOPHONE_HUB_SEO,
  FRANCOPHONE_MACRO_AREAS,
  FRANCOPHONE_REGIONS,
  francophonePath,
  getFrancophoneRegion,
  getFrancophoneRegionsByMacroArea,
  type FrancophoneMacroAreaId,
} from '../../../data/reference/francophone';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { speakFrench, stopFrenchAudio } from './speech';

type AreaFilter = 'all' | FrancophoneMacroAreaId;

export function FrancophoneHub() {
  const [selectedArea, setSelectedArea] = useState<AreaFilter>('all');
  const [previewSlug, setPreviewSlug] = useState<string>(FRANCOPHONE_REGIONS[0].slug);
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopFrenchAudio();
    };
  }, []);

  const visibleAreas =
    selectedArea === 'all'
      ? FRANCOPHONE_MACRO_AREAS
      : FRANCOPHONE_MACRO_AREAS.filter((area) => area.id === selectedArea);

  const previewRegion = getFrancophoneRegion(previewSlug) ?? FRANCOPHONE_REGIONS[0];

  const playAudio = async (key: string, text: string) => {
    setActiveAudioKey(key);
    await speakFrench(text);
    setActiveAudioKey((prev) => (prev === key ? null : prev));
  };

  return (
    <MarketingLayout
      route={FRANCOPHONE_HUB_PATH}
      seo={FRANCOPHONE_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Francophone Varieties' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header>
          <Eyebrow>Francophone reference hub</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            Francophone varieties &amp; regional French
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            French is spoken by over 320 million people across five continents. Explore {FRANCOPHONE_REGIONS.length}{' '}
            regional varieties—from Québec and Belgium to West Africa, the Maghreb, and the Caribbean—with side-by-side
            vocabulary tables, pronunciation notes, and French audio.
          </p>
        </header>

        <section
          aria-labelledby="comparison-preview-heading"
          className="rounded-2xl border mk-hairline p-5 md:p-6 space-y-5"
          style={{ background: 'var(--mk-surface)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="comparison-preview-heading" className="font-display text-2xl flex items-center gap-2">
                <Globe size={22} aria-hidden="true" style={{ color: 'var(--mk-accent)' }} />
                Regional vs. Standard French preview
              </h2>
              <p className="text-sm mt-1" style={MUTED}>
                Pick a Francophone region to compare everyday expressions against Metropolitan Standard French and hear
                both spoken aloud.
              </p>
            </div>
            <a href={francophonePath(previewRegion.slug)} className="mk-link mk-focus text-sm font-semibold underline">
              Open full {previewRegion.name} guide →
            </a>
          </div>

          <div role="group" aria-label="Select region for comparison preview" className="flex flex-wrap gap-2">
            {FRANCOPHONE_REGIONS.map((region) => {
              const active = region.slug === previewRegion.slug;
              return (
                <button
                  key={region.slug}
                  type="button"
                  onClick={() => setPreviewSlug(region.slug)}
                  aria-pressed={active}
                  className="mk-focus px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors"
                  style={
                    active
                      ? {
                          background: 'var(--mk-accent-strong)',
                          color: 'var(--mk-accent-ink)',
                          borderColor: 'var(--mk-accent-strong)',
                        }
                      : {
                          background: 'var(--mk-card)',
                          color: 'var(--mk-ink-muted)',
                          borderColor: 'var(--mk-hairline-strong)',
                        }
                  }
                >
                  {region.name}
                </button>
              );
            })}
          </div>

          <div className="overflow-x-auto rounded-xl border mk-hairline" style={{ background: 'var(--mk-card)' }}>
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b mk-hairline" style={{ background: 'var(--mk-surface)' }}>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    {previewRegion.name}
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Metropolitan Standard
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    English
                  </th>
                </tr>
              </thead>
              <tbody>
                {previewRegion.comparisons.slice(0, 4).map((item, idx) => {
                  const regKey = `preview-reg-${previewRegion.slug}-${idx}`;
                  const stdKey = `preview-std-${previewRegion.slug}-${idx}`;
                  return (
                    <tr key={item.regional} className="border-b mk-hairline last:border-b-0">
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-between gap-2">
                          <Fr className="font-semibold">{item.regional}</Fr>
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
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-between gap-2">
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
                      <td className="py-3 px-4" style={MUTED}>
                        {item.english}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <nav aria-label="Filter Francophone world regions" className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedArea('all')}
            aria-pressed={selectedArea === 'all'}
            className="mk-focus px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors"
            style={
              selectedArea === 'all'
                ? {
                    background: 'var(--mk-accent-strong)',
                    color: 'var(--mk-accent-ink)',
                    borderColor: 'var(--mk-accent-strong)',
                  }
                : {
                    background: 'var(--mk-surface)',
                    color: 'var(--mk-ink-muted)',
                    borderColor: 'var(--mk-hairline-strong)',
                  }
            }
          >
            All regions ({FRANCOPHONE_REGIONS.length})
          </button>
          {FRANCOPHONE_MACRO_AREAS.map((area) => {
            const active = selectedArea === area.id;
            const count = getFrancophoneRegionsByMacroArea(area.id).length;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => setSelectedArea(area.id)}
                aria-pressed={active}
                className="mk-focus px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors"
                style={
                  active
                    ? {
                        background: 'var(--mk-accent-strong)',
                        color: 'var(--mk-accent-ink)',
                        borderColor: 'var(--mk-accent-strong)',
                      }
                    : {
                        background: 'var(--mk-surface)',
                        color: 'var(--mk-ink-muted)',
                        borderColor: 'var(--mk-hairline-strong)',
                      }
                }
              >
                {area.label} ({count})
              </button>
            );
          })}
        </nav>

        <div className="space-y-12">
          {visibleAreas.map((area) => {
            const regions = getFrancophoneRegionsByMacroArea(area.id);
            return (
              <section key={area.id} id={area.id} className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl md:text-3xl leading-snug">{area.label}</h2>
                  <p className="text-sm md:text-base leading-relaxed mt-1 max-w-2xl" style={MUTED}>
                    {area.description}
                  </p>
                </div>

                <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {regions.map((region) => (
                    <li key={region.slug}>
                      <a
                        href={francophonePath(region.slug)}
                        className="mk-card mk-focus flex flex-col h-full rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-medium" style={{ color: 'var(--mk-accent)' }}>
                            <Fr>{region.frName}</Fr>
                          </span>
                          <span className="text-xs shrink-0" style={FAINT}>
                            {region.speakerEstimate}
                          </span>
                        </div>
                        <h3 className="font-display text-lg leading-snug mk-link mb-2">{region.name}</h3>
                        <p className="text-sm leading-relaxed mb-4 flex-1" style={MUTED}>
                          {region.summary}
                        </p>
                        <p className="text-xs font-semibold pt-3 border-t mk-hairline" style={FAINT}>
                          {region.comparisons.length} comparisons · {region.sampleSentences.length} audio samples
                        </p>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <PracticePanel
          heading="Practise understanding and speaking global French"
          body="Build confidence listening to and speaking French across everyday topics—with clear, supportive feedback on every response."
          button="Start practising free"
          cta="culture_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}

export { FrancophoneHub as HubScreen };
