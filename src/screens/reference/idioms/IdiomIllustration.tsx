import { CLASSIC_ARTWORK } from './idiomArtworkClassic';
import { SLANG_VERLAN_ARTWORK } from './idiomArtworkSlang';

const ALL_ARTWORK = {
  ...CLASSIC_ARTWORK,
  ...SLANG_VERLAN_ARTWORK,
};

export function IdiomIllustration({
  slug,
  label,
  className = 'w-full h-auto',
}: {
  slug: string;
  label: string;
  className?: string;
}) {
  const renderScene = ALL_ARTWORK[slug];
  return (
    <svg
      viewBox="0 0 240 160"
      role="img"
      aria-label={`Illustration for ${label}`}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="2"
        y="2"
        width="236"
        height="156"
        rx="16"
        fill="var(--mk-card)"
        stroke="var(--mk-hairline)"
        strokeWidth="1.5"
      />
      <circle cx="30" cy="24" r="3" fill="var(--mk-accent-soft)" />
      <circle cx="212" cy="136" r="4" fill="var(--mk-accent-soft)" />
      {renderScene ? (
        renderScene()
      ) : (
        <text x="120" y="86" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--mk-accent)">
          {label}
        </text>
      )}
    </svg>
  );
}
