import { useEffect, useState, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';

/**
 * Classe Live's shared visuals (Design System v2: role tokens only, no glow, no gradients, no
 * looping motion). A choice is told apart by its letter AND its colour, never colour alone.
 */
export const LETTERS = ['A', 'B', 'C', 'D'] as const;

interface ChoiceTone {
  border: string;
  badge: string;
  bar: string;
}

const TONES: readonly ChoiceTone[] = [
  { border: 'border-action', badge: 'bg-action-soft text-action-text', bar: 'bg-action' },
  { border: 'border-info-text', badge: 'bg-info-soft text-info-text', bar: 'bg-info-text' },
  { border: 'border-reward', badge: 'bg-reward-soft text-reward-text', bar: 'bg-reward' },
  { border: 'border-streak', badge: 'bg-track text-streak-text', bar: 'bg-streak' },
];

export function choiceTone(index: number): ChoiceTone {
  return TONES[index % TONES.length];
}

export type TileState = 'idle' | 'picked' | 'right' | 'wrong' | 'faded';

interface ChoiceTileProps {
  index: number;
  text: string;
  state?: TileState;
  size?: 'board' | 'phone';
  onPick?: () => void;
  disabled?: boolean;
  trailing?: ReactNode;
}

export function ChoiceTile({ index, text, state = 'idle', size = 'phone', onPick, disabled, trailing }: ChoiceTileProps) {
  const tone = choiceTone(index);
  const board = size === 'board';
  const frame =
    state === 'right'
      ? 'border-progress bg-progress-soft'
      : state === 'wrong'
        ? 'border-correction bg-correction-soft'
        : state === 'faded'
          ? 'border-hairline bg-surface-recessed text-ink-subtle'
          : state === 'picked'
            ? `${tone.border} bg-action-soft`
            : `${tone.border} bg-surface`;
  const body = (
    <>
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center rounded-control font-numeral font-semibold ${
          board ? 'h-14 w-14 text-h2' : 'h-10 w-10 text-title'
        } ${state === 'faded' ? 'bg-track text-ink-subtle' : tone.badge}`}
      >
        {LETTERS[index]}
      </span>
      <span className={`min-w-0 flex-1 text-left font-semibold ${board ? 'text-h2 leading-tight' : 'text-subtitle'} break-words`}>
        <span className="sr-only">{`Choice ${LETTERS[index]}: `}</span>
        {text}
      </span>
      {state === 'right' && <Check aria-label="Right answer" className="shrink-0 text-progress-text" size={board ? 40 : 28} />}
      {state === 'wrong' && <X aria-label="Your answer" className="shrink-0 text-correction-text" size={board ? 40 : 28} />}
      {trailing}
    </>
  );
  const cls = `flex w-full items-center gap-4 rounded-card border-2 ${board ? 'min-h-[112px] px-6 py-5' : 'min-h-[76px] px-4 py-3'} ${frame} text-ink transition-[background-color,border-color,transform] duration-state ease-smooth`;
  if (!onPick) return <div className={cls}>{body}</div>;
  return (
    <button type="button" onClick={onPick} disabled={disabled} className={`${cls} active:scale-[.97] active:duration-press disabled:active:scale-100`}>
      {body}
    </button>
  );
}

/** A bar that empties as time runs out. */
export function TimerBar({ fraction, tall }: { fraction: number; tall?: boolean }) {
  const pct = Math.max(0, Math.min(1, fraction)) * 100;
  const tone = pct < 20 ? 'bg-correction' : pct < 45 ? 'bg-reward' : 'bg-action';
  return (
    <div className={`w-full overflow-hidden rounded-pill bg-track ${tall ? 'h-3' : 'h-2'}`} role="presentation">
      <div className={`h-full rounded-pill ${tone}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

export function formatPoints(n: number): string {
  return n.toLocaleString('en-GB');
}

/** The game code with a thin space in the middle: 482 913. */
export function formatCode(code: string): string {
  return code.length === 6 ? `${code.slice(0, 3)} ${code.slice(3)}` : code;
}

/** A QR code drawn as SVG in the ink colour (the library is loaded only on the board). */
export function QrCode({ text, size = 220, label }: { text: string; size?: number; label: string }) {
  const [cells, setCells] = useState<boolean[][] | null>(null);
  useEffect(() => {
    let live = true;
    void import('qrcode-generator').then(({ default: qrcode }) => {
      const qr = qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      const n = qr.getModuleCount();
      const grid = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => qr.isDark(r, c)));
      if (live) setCells(grid);
    }).catch(() => undefined);
    return () => {
      live = false;
    };
  }, [text]);
  if (!cells) return <div style={{ width: size, height: size }} className="rounded-card bg-surface-recessed" aria-hidden="true" />;
  const n = cells.length;
  const quiet = 2;
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`${-quiet} ${-quiet} ${n + quiet * 2} ${n + quiet * 2}`}
      width={size}
      height={size}
      className="rounded-card bg-surface text-ink"
      shapeRendering="crispEdges"
    >
      {cells.flatMap((row, r) => row.map((dark, c) => (dark ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="currentColor" /> : null)))}
    </svg>
  );
}
