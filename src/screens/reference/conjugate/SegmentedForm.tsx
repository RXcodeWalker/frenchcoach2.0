import type { CSSProperties } from 'react';
import type { ConjugatedForm, SegmentRole } from '../../../data/reference/conjugate/types';
import { Fr } from '../../publicContent/parts';

const ROLE_STYLES: Record<SegmentRole, CSSProperties> = {
  stem: { color: 'var(--mk-ink)' },
  ending: { color: 'var(--mk-accent)', fontWeight: 600 },
  irregular: {
    color: 'var(--mk-warn)',
    fontWeight: 700,
    textDecoration: 'underline',
    textDecorationThickness: '2px',
    textUnderlineOffset: '3px',
  },
  aux: { color: 'var(--mk-good)', fontWeight: 600 },
  reflexive: { color: 'var(--mk-good)', fontWeight: 600 },
};

/**
 * Renders a conjugated verb form with stems, regular endings, irregular shifts,
 * and auxiliaries/reflexive pronouns visually distinguished.
 */
export function SegmentedVerbText({ form }: { form: ConjugatedForm }) {
  return (
    <Fr className="text-base leading-snug">
      {form.segments.map((seg, idx) => (
        <span key={`${idx}-${seg.role}`} style={ROLE_STYLES[seg.role]}>
          {seg.text}
        </span>
      ))}
    </Fr>
  );
}

export function HighlightLegend() {
  return (
    <div
      className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border mk-hairline px-4 py-3 text-xs"
      style={{ background: 'var(--mk-surface)' }}
    >
      <span className="font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-ink-faint)' }}>
        Pattern key:
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span style={ROLE_STYLES.stem}>Base stem</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span style={ROLE_STYLES.ending}>Regular ending</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span style={ROLE_STYLES.irregular}>Irregular stem / form</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span style={ROLE_STYLES.aux}>Auxiliary / reflexive</span>
      </span>
    </div>
  );
}
