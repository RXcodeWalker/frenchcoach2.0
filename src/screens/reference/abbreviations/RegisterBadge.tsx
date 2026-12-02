import {
  ABBREVIATION_REGISTER_LABEL,
  type AbbreviationRegister,
} from '../../../data/reference/abbreviations';

const STYLE_BY_REGISTER: Record<
  AbbreviationRegister,
  { color: string; borderColor: string; background: string }
> = {
  formal: {
    color: 'var(--mk-accent)',
    borderColor: 'var(--mk-accent)',
    background: 'var(--mk-accent-soft)',
  },
  everyday: {
    color: 'var(--mk-good)',
    borderColor: 'var(--mk-good)',
    background: 'var(--mk-surface)',
  },
  casual: {
    color: 'var(--mk-ink)',
    borderColor: 'var(--mk-hairline-strong)',
    background: 'var(--mk-surface)',
  },
  texting: {
    color: 'var(--mk-warn)',
    borderColor: 'var(--mk-warn)',
    background: 'var(--mk-surface)',
  },
};

export function RegisterBadge({ register }: { register: AbbreviationRegister }) {
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-semibold tracking-wide uppercase"
      style={STYLE_BY_REGISTER[register]}
    >
      {ABBREVIATION_REGISTER_LABEL[register]}
    </span>
  );
}
