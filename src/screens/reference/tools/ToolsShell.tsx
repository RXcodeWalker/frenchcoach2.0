import type { ReactNode } from 'react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  TOOLS_HUB_PATH,
  TOOLS_LIST,
  getSeoForPath,
  type ToolDefinition,
} from '../../../data/reference/tools';
import { Eyebrow, LinkCard, PracticePanel } from '../../publicContent/parts';
import { MUTED } from '../../publicContent/styles';

export function ToolsShell({
  tool,
  children,
}: {
  tool: ToolDefinition;
  children: ReactNode;
}) {
  const siblings = TOOLS_LIST.filter((t) => t.slug !== tool.slug);

  return (
    <MarketingLayout
      route={tool.path}
      seo={getSeoForPath(tool.path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Free French Tools', href: TOOLS_HUB_PATH },
        { label: tool.shortTitle },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header>
          <Eyebrow>Free French tool</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            {tool.title}
          </h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            {tool.description}
          </p>
        </header>

        {children}

        <section>
          <h2 className="font-display text-2xl mb-4">More free French tools</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {siblings.map((s) => (
              <LinkCard key={s.slug} href={s.path} title={s.shortTitle} sub={s.teaches} />
            ))}
          </div>
          <p className="text-sm mt-4" style={MUTED}>
            <a href={TOOLS_HUB_PATH} className="mk-link">
              View all free French tools
            </a>
          </p>
        </section>

        <PracticePanel
          heading="Ready to practise speaking out loud?"
          body="Use these numbers, liaisons, genders, and times in real French speaking prompts with instant feedback. Free to start, no card needed."
          button="Start practising free"
          cta="tools_page_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
