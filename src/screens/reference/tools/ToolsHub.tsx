import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  HUB_PATH,
  TOOLS_LIST,
  getSeoForPath,
} from '../../../data/reference/tools';
import { Eyebrow, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';

export function ToolsHub() {
  return (
    <MarketingLayout
      route={HUB_PATH}
      seo={getSeoForPath(HUB_PATH)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Free French Tools' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>Free French tools</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            Free French learning tools
          </h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            Four fast, interactive utilities to check your French numbers, liaisons, noun gender,
            and dates &amp; times — each with clear grammar explanations and native-style audio
            playback.
          </p>
        </header>

        <section>
          <h2 className="font-display text-2xl mb-5">Choose a tool</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {TOOLS_LIST.map((tool) => (
              <li key={tool.slug}>
                <LinkCard href={tool.path} title={tool.title} sub={tool.description} />
              </li>
            ))}
          </ul>
          <p className="text-xs leading-relaxed mt-4" style={FAINT}>
            Every tool runs locally in your browser — no sign-up required.
          </p>
        </section>

        <PracticePanel
          heading="Practise these skills in real conversations"
          body="Turn numbers, times, genders, and liaisons into fluent spoken French with guided prompts and instant feedback. Free to start, no card needed."
          button="Start practising free"
          cta="tools_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
