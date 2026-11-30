import { Check, Minus } from 'lucide-react';
import type { SlotKind } from '../../data/answerBuilder';
import { splitBySignals } from './engine';
import type { PartHeard } from './heard';
import { STRUCTURES } from './structures';

/** French text with the words that carry a structure in bold and underlined (never colour alone). */
export function SignalText({ text, signals }: { text: string; signals: readonly string[] }) {
  return (
    <>
      {splitBySignals(text, signals).map((piece, i) =>
        piece.signal ? (
          <strong key={i} data-signal="true" className="font-semibold text-action-text underline decoration-action decoration-2 underline-offset-4">
            {piece.text}
          </strong>
        ) : (
          <span key={i}>{piece.text}</span>
        ),
      )}
    </>
  );
}

/** The name of a part as a small label. */
export function PartLabel({ slot, className = '' }: { slot: SlotKind; className?: string }) {
  return (
    <span className={`inline-flex h-6 items-center rounded-pill bg-action-soft px-2.5 text-[12px] font-semibold text-action-text ${className}`} data-testid={`ab-label-${slot}`}>
      {STRUCTURES[slot].label}
    </span>
  );
}

/**
 * Which parts the browser's captions picked up. Neutral on purpose: a part
 * that was not picked up is "not picked up" (a recogniser misses words), not
 * wrong, and nothing here is coloured as right or wrong.
 */
export function HeardParts({ parts }: { parts: readonly PartHeard[] }) {
  return (
    <ul className="flex flex-col gap-1.5" data-testid="ab-heard-parts">
      {parts.map(p => (
        <li
          key={p.slot}
          data-testid={`ab-heard-${p.slot}`}
          data-heard={p.heard}
          className={`flex items-center gap-2 rounded-control px-3 py-2 text-[14px] ${p.heard ? 'bg-info-soft text-info-text' : 'bg-surface-recessed text-ink-muted'}`}
        >
          {p.heard ? <Check size={16} aria-hidden="true" /> : <Minus size={16} aria-hidden="true" />}
          <span className="font-semibold">{STRUCTURES[p.slot].label}</span>
          <span className="ml-auto text-[13px]">{p.heard ? 'Picked up' : 'Not picked up'}</span>
        </li>
      ))}
    </ul>
  );
}
