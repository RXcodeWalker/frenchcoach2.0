import type { ReactNode } from 'react';

/** A section of the Exam Hub: an eyebrow, a title and a one-line promise, then its content. */
export function HubSection({
  id,
  eyebrow,
  title,
  intro,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={`hub-${id}`} aria-labelledby={`hub-${id}-title`} className="flex scroll-mt-24 flex-col gap-4" data-testid={`hub-section-${id}`}>
      <header className="flex flex-col gap-1">
        <span className="text-eyebrow uppercase text-ink-subtle">{eyebrow}</span>
        <h2 id={`hub-${id}-title`} className="exam-serif text-display-m text-ink">
          {title}
        </h2>
        {intro && <p className="text-body-base text-ink-muted [text-wrap:pretty]">{intro}</p>}
      </header>
      {children}
    </section>
  );
}

/** Where a fact comes from, in small print: `Syl` for the syllabus, `TN` for the Teacher/Examiner Notes. */
export function SourceTag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex w-fit items-center rounded-pill border border-hairline px-2 py-0.5 text-caption text-ink-subtle" title="Where this comes from in Cambridge’s documents">
      {children}
    </span>
  );
}

export function Bullets({ items }: { items: readonly ReactNode[] }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-body-s text-ink-muted">
          <span aria-hidden="true" className="mt-[9px] h-1 w-1 shrink-0 rounded-pill bg-ink-subtle" />
          <span className="[text-wrap:pretty]">{item}</span>
        </li>
      ))}
    </ul>
  );
}
