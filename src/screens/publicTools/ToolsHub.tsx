import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { TOOLS_HUB_SEO } from '../../config/publicToolsSeo';
import {
  TOOL_DATES_PATH,
  TOOL_GENDER_PATH,
  TOOL_LIAISON_PATH,
  TOOL_NUMBERS_PATH,
  TOOLS_HUB_PATH,
} from '../../data/publicTools/paths';
import { Eyebrow, LinkCard, PracticePanel } from '../publicContent/parts';
import { MUTED } from '../publicContent/styles';

const TOOLS = [
  { href: TOOL_NUMBERS_PATH, title: 'Number to French converter', sub: 'Cardinals and ordinals in words' },
  { href: TOOL_LIAISON_PATH, title: 'Liaison checker', sub: 'Compulsory and forbidden links from cited rules' },
  { href: TOOL_GENDER_PATH, title: 'Gender guesser', sub: 'Ending patterns — a hint, not a dictionary' },
  { href: TOOL_DATES_PATH, title: 'Date and time speaker', sub: 'French phrases you can listen to' },
] as const;

export function ToolsHub() {
  return (
    <MarketingLayout
      route={TOOLS_HUB_PATH}
      seo={TOOLS_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Free French tools' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>Study tools</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">Free French tools for IGCSE learners</h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            Four small tools you can use without signing in: numbers, liaison, gender patterns, and dates and times
            spoken aloud. They use the same deterministic rules as French Coach — no marks, no AI, no account.
          </p>
        </header>

        <section>
          <h2 className="font-display text-2xl mb-5">Choose a tool</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {TOOLS.map((t) => (
              <li key={t.href}>
                <LinkCard href={t.href} title={t.title} sub={t.sub} />
              </li>
            ))}
          </ul>
        </section>

        <PracticePanel
          heading="Ready to speak French out loud?"
          body="French Coach lets you answer IGCSE-style questions by voice, see a transcript, and get feedback — free to start."
          button="Start practising free"
          cta="tools_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}