import { Star, Turtle, Volume2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { conjugateAll } from '../../domain/conjugation/conjugate';
import type { FormId, Verb } from '../../domain/conjugation/types';
import type { Speed } from './audio';
import { FORM_INFO } from './forms';

/** Earned stars out of three, readable as one label. */
export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span role="img" aria-label={`${value} of 3 stars`} className="inline-flex items-center gap-0.5">
      {[1, 2, 3].map(n => (
        <Star key={n} size={size} strokeWidth={1.75} aria-hidden="true" className={n <= value ? 'fill-current text-reward-text' : 'text-hairline-strong'} />
      ))}
    </span>
  );
}

/** The name of a tense as a small label. */
export function FormChip({ form }: { form: FormId }) {
  return (
    <span className="inline-flex h-7 items-center rounded-pill bg-action-soft px-3 text-[13px] font-semibold text-action-text" data-testid="verbgym-form">
      {FORM_INFO[form].fr}
    </span>
  );
}

/** Listen (primary) and Slower: the two ways to hear a line. */
export function ListenButtons({
  playing, heard, onListen, size = 'lg', secondary = false,
}: {
  playing: Speed | null;
  heard: number;
  onListen: (speed: Speed) => void;
  size?: 'lg' | 'md';
  secondary?: boolean;
}) {
  return (
    <div className="flex gap-2">
      <Button size={size} variant={secondary ? 'secondary' : 'primary'} className="flex-1" onClick={() => onListen('normal')} data-testid="verbgym-listen" data-playing={playing === 'normal' || undefined}>
        <Volume2 size={18} aria-hidden="true" />
        {playing === 'normal' ? 'Playing…' : heard > 0 ? 'Listen again' : 'Listen'}
      </Button>
      <Button size={size} variant="secondary" onClick={() => onListen('slow')} data-testid="verbgym-slow" data-playing={playing === 'slow' || undefined}>
        <Turtle size={18} aria-hidden="true" />
        {playing === 'slow' ? 'Playing…' : 'Slower'}
      </Button>
    </div>
  );
}

/** One tense of one verb, person by person. */
export function TenseTable({
  verb, form, highlight, onSpeak,
}: {
  verb: Verb;
  form: FormId;
  /** The row to point out (the one that was asked). */
  highlight?: string | null;
  /** Adds a play button per row when the device can say French. */
  onSpeak?: (text: string) => void;
}) {
  const rows = conjugateAll(verb, form);
  return (
    <table className="w-full text-left text-[15px]" data-testid={`verbgym-table-${form}`}>
      <caption className="sr-only">
        {FORM_INFO[form].fr} of {verb.inf}
      </caption>
      <tbody className="divide-y divide-hairline">
        {rows.map(c => {
          const key = c.subject ?? '-';
          const marked = highlight === key;
          return (
            <tr key={key + c.phrase} className={marked ? 'bg-action-soft' : undefined} aria-current={marked ? 'true' : undefined}>
              <td className="py-2 pl-2 pr-3 text-[15px] text-ink" lang="fr">
                <span className={marked ? 'font-semibold' : undefined}>{c.phrase}</span>
                {c.alts.length > 0 && <span className="ml-2 text-[13px] text-ink-subtle">or {c.alts.join(', ')}</span>}
              </td>
              {onSpeak && (
                <td className="w-10 py-1 pr-2 text-right">
                  <button
                    type="button"
                    onClick={() => onSpeak(c.phrase)}
                    aria-label={`Hear “${c.phrase}”`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-control text-ink-muted transition-colors duration-state ease-smooth hover:bg-track hover:text-ink"
                  >
                    <Volume2 size={16} aria-hidden="true" />
                  </button>
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
