import type { ReactNode } from 'react';
import type { CulturePillarId } from '../../../data/reference/culture';

const ICONS: Record<CulturePillarId, () => ReactNode> = {
  food: () => (
    <>
      {/* Croissant + coffee cup */}
      <path
        d="M12 28c2-9 12-14 20-10 8 4 10 13 6 19-6-4-18-4-26-9z"
        fill="var(--mk-warn)"
        fillOpacity="0.22"
        stroke="var(--mk-warn)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M18 19l4 9M27 18l-2 9" stroke="var(--mk-warn)" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M10 38h28" stroke="var(--mk-ink)" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  festivals: () => (
    <>
      {/* Fireworks burst */}
      <circle cx="24" cy="22" r="4" fill="var(--mk-accent)" />
      <path
        d="M24 8v6M24 30v6M10 22h6M32 22h6M14 12l4 4M30 28l4 4M34 12l-4 4M18 28l-4 4"
        stroke="var(--mk-warn)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="13" cy="36" r="2" fill="var(--mk-good)" />
      <circle cx="35" cy="36" r="2" fill="var(--mk-accent)" />
    </>
  ),
  'music-cinema': () => (
    <>
      {/* Clapperboard + musical note */}
      <rect x="8" y="16" width="26" height="20" rx="3" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.2" />
      <path d="M8 22h26M14 16l4 6M22 16l4 6" stroke="var(--mk-accent)" strokeWidth="2" />
      <circle cx="36" cy="32" r="4" fill="var(--mk-good)" fillOpacity="0.3" stroke="var(--mk-good)" strokeWidth="2" />
      <path d="M40 32V16l-6 2" fill="none" stroke="var(--mk-good)" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  regions: () => (
    <>
      {/* Compass / map pin */}
      <path
        d="M24 8c-7 0-12 5-12 12 0 9 12 20 12 20s12-11 12-20c0-7-5-12-12-12z"
        fill="var(--mk-accent-soft)"
        stroke="var(--mk-accent)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="20" r="4.5" fill="var(--mk-card)" stroke="var(--mk-accent)" strokeWidth="2" />
    </>
  ),
  francophone: () => (
    <>
      {/* Globe with meridians */}
      <circle cx="24" cy="24" r="15" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.2" />
      <ellipse cx="24" cy="24" rx="7" ry="15" fill="none" stroke="var(--mk-accent)" strokeWidth="1.8" />
      <path d="M9 24h30M12 16h24M12 32h24" stroke="var(--mk-accent)" strokeWidth="1.8" />
    </>
  ),
  school: () => (
    <>
      {/* Open book + 20/20 pencil */}
      <path
        d="M8 14c5 0 11 2 16 5 5-3 11-5 16-5v22c-5 0-11 2-16 5-5-3-11-5-16-5V14z"
        fill="var(--mk-surface)"
        stroke="var(--mk-ink)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M24 19v22" stroke="var(--mk-accent)" strokeWidth="2" />
      <path d="M13 22h6M13 28h6M29 22h6M29 28h6" stroke="var(--mk-accent)" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
};

export function CulturePillarIcon({
  pillar,
  label,
  className = 'w-11 h-11 shrink-0',
}: {
  pillar: CulturePillarId;
  label: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label={label}
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="1" y="1" width="46" height="46" rx="12" fill="var(--mk-card)" stroke="var(--mk-hairline)" strokeWidth="1.5" />
      {ICONS[pillar]()}
    </svg>
  );
}
