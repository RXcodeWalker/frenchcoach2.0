import { IDIOM_REGISTER_LABEL, type IdiomRegister } from '../../../data/reference/idioms';

const STYLE_BY_REGISTER: Record<IdiomRegister, { color: string; borderColor: string; background: string }> = {
  idiom: {
    color: 'var(--mk-accent)',
    borderColor: 'var(--mk-accent)',
    background: 'var(--mk-accent-soft)',
  },
  slang: {
    color: 'var(--mk-good)',
    borderColor: 'var(--mk-good)',
    background: 'var(--mk-surface)',
  },
  verlan: {
    color: 'var(--mk-warn)',
    borderColor: 'var(--mk-warn)',
    background: 'var(--mk-surface)',
  },
};

export function RegisterBadge({ register }: { register: IdiomRegister }) {
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full border text-xs font-semibold tracking-wide uppercase"
      style={STYLE_BY_REGISTER[register]}
    >
      {IDIOM_REGISTER_LABEL[register]}
    </span>
  );
}
