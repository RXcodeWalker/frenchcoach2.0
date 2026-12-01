import { useId } from 'react';
import type { ArticulationProfile, TongueFrontness, TongueHeight } from '../../../data/reference/pronunciation/types';
import { FAINT, MUTED } from '../../publicContent/styles';

interface MouthDiagramProps {
  ipa: string;
  articulation: ArticulationProfile;
}

const HEIGHT_Y: Record<TongueHeight, number> = {
  high: 96,
  'mid-high': 114,
  'mid-low': 132,
  low: 150,
};

const FRONTNESS_X: Record<TongueFrontness, number> = {
  front: 112,
  central: 148,
  back: 184,
};

function computeTongueTarget(a: ArticulationProfile): { x: number; y: number } {
  if (a.kind !== 'consonant') {
    return {
      x: FRONTNESS_X[a.tongueFrontness],
      y: HEIGHT_Y[a.tongueHeight],
    };
  }
  switch (a.place) {
    case 'bilabial':
    case 'labiodental':
      return { x: 136, y: 130 };
    case 'dental-alveolar':
      return { x: 88, y: 92 };
    case 'postalveolar':
      return { x: 108, y: 86 };
    case 'palatal':
      return { x: 136, y: 84 };
    case 'velar':
      return { x: 174, y: 92 };
    case 'uvular':
      return { x: 196, y: 104 };
    default:
      return { x: FRONTNESS_X[a.tongueFrontness], y: HEIGHT_Y[a.tongueHeight] };
  }
}

function buildTonguePath(a: ArticulationProfile, target: { x: number; y: number }): string {
  // Sagittal tongue outline: tip on the left (near lower/upper teeth), root on the right (pharynx).
  const isDentalOrAlveolar = a.kind === 'consonant' && a.place === 'dental-alveolar';
  const isPostalveolar = a.kind === 'consonant' && a.place === 'postalveolar';
  const tipX = isDentalOrAlveolar ? 82 : isPostalveolar ? 92 : 84;
  const tipY = isDentalOrAlveolar ? 95 : isPostalveolar ? 104 : 138;

  const midCtrlX = Math.max(96, target.x - 16);
  const midCtrlY = target.y - 4;
  const backCtrlX = Math.min(206, target.x + 28);
  const backCtrlY = target.y + 8;

  return `M ${tipX} ${tipY} Q ${midCtrlX} ${midCtrlY} ${target.x} ${target.y} Q ${backCtrlX} ${backCtrlY} 214 166 L 214 192 L 96 192 Q 80 162 ${tipX} ${tipY} Z`;
}

function formatLipLabel(rounding: ArticulationProfile['lipRounding']): string {
  if (rounding === 'rounded') return 'Rounded / protruded';
  if (rounding === 'spread') return 'Spread / unrounded';
  return 'Neutral / relaxed';
}

function formatPlaceLabel(place: ArticulationProfile['place']): string {
  switch (place) {
    case 'bilabial':
      return 'Both lips';
    case 'labiodental':
      return 'Upper teeth & lower lip';
    case 'dental-alveolar':
      return 'Upper teeth / alveolar ridge';
    case 'postalveolar':
      return 'Just behind alveolar ridge';
    case 'palatal':
      return 'Hard palate';
    case 'velar':
      return 'Soft palate (velum)';
    case 'uvular':
      return 'Uvula / back throat';
    default:
      return 'Open oral vocal tract';
  }
}

/**
 * Clean inline SVG sagittal cross-section diagram of the vocal tract.
 * Shows tongue position/constriction, lip posture, velum & nasal airflow, and voicing.
 */
export function MouthDiagram({ ipa, articulation }: MouthDiagramProps) {
  const titleId = useId();
  const descId = useId();

  const target = computeTongueTarget(articulation);
  const tonguePath = buildTonguePath(articulation, target);

  const jawDrop =
    articulation.tongueHeight === 'low'
      ? 16
      : articulation.tongueHeight === 'mid-low'
        ? 10
        : articulation.tongueHeight === 'mid-high'
          ? 5
          : 0;

  const isBilabial = articulation.kind === 'consonant' && articulation.place === 'bilabial';
  const isLabiodental = articulation.kind === 'consonant' && articulation.place === 'labiodental';
  const isRounded = articulation.lipRounding === 'rounded';

  const upperLipX = isRounded ? 44 : 52;
  const lowerLipX = isRounded ? 46 : 54;
  const lowerLipY = isBilabial ? 116 : isLabiodental ? 114 : 126 + jawDrop * 0.65;

  // Velum lowers forward/down when nasalFlow is true, opening the nasal passage.
  const velumPath = articulation.nasalFlow
    ? 'M 176 74 Q 194 86 198 106'
    : 'M 176 74 Q 204 78 224 88';

  const diagramTitle = `Articulation diagram for French ${ipa}`;
  const diagramDesc = `${articulation.summaryLabel}. Lips: ${formatLipLabel(articulation.lipRounding)}. Airflow: ${
    articulation.nasalFlow ? 'oral and nasal cavities open' : 'oral cavity only'
  }. Voicing: ${articulation.voicing}.`;

  return (
    <figure className="rounded-2xl border mk-hairline p-5 md:p-6" style={{ background: 'var(--mk-card)' }}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
          Vocal tract diagram
        </span>
        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full mk-chip">
          {articulation.summaryLabel}
        </span>
      </div>

      <svg
        viewBox="0 0 320 226"
        className="w-full max-w-[420px] mx-auto block"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
      >
        <title id={titleId}>{diagramTitle}</title>
        <desc id={descId}>{diagramDesc}</desc>

        {/* Nasal cavity chamber */}
        <path
          d="M 68 62 C 88 26, 168 18, 212 44 C 228 54, 232 74, 226 92 L 176 74 C 148 68, 108 72, 74 78 Z"
          fill={articulation.nasalFlow ? 'var(--mk-accent-soft)' : 'var(--mk-surface)'}
          stroke={articulation.nasalFlow ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)'}
          strokeWidth={articulation.nasalFlow ? 1.6 : 1.1}
          strokeDasharray={articulation.nasalFlow ? undefined : '3 3'}
        />

        {/* Nose profile & upper lip */}
        <path
          d={`M 74 26 L 44 62 Q 40 70 52 74 L 58 84 Q ${upperLipX} 96 ${upperLipX + 12} 106 L 68 106`}
          fill="none"
          stroke="var(--mk-ink-muted)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Upper teeth */}
        <path
          d="M 70 98 L 70 112 L 78 112 L 78 96"
          fill="var(--mk-surface)"
          stroke="var(--mk-ink-muted)"
          strokeWidth={1.6}
          strokeLinejoin="round"
        />

        {/* Alveolar ridge & hard palate */}
        <path
          d="M 78 96 Q 94 74 136 72 Q 160 71 176 74"
          fill="none"
          stroke="var(--mk-ink)"
          strokeWidth={2.4}
          strokeLinecap="round"
        />

        {/* Soft palate / velum + uvula */}
        <path
          d={velumPath}
          fill="none"
          stroke={articulation.nasalFlow ? 'var(--mk-good)' : 'var(--mk-accent)'}
          strokeWidth={2.6}
          strokeLinecap="round"
        />

        {/* Back pharyngeal wall */}
        <path
          d="M 226 84 L 228 196"
          fill="none"
          stroke="var(--mk-ink-muted)"
          strokeWidth={2}
          strokeLinecap="round"
        />

        {/* Lower jaw & lower lip */}
        <path
          d={`M ${lowerLipX + 10} ${lowerLipY} Q ${lowerLipX} ${lowerLipY + 6} ${lowerLipX + 12} ${lowerLipY + 18} L 68 ${156 + jawDrop * 0.5} Q 76 188 96 196`}
          fill="none"
          stroke="var(--mk-ink-muted)"
          strokeWidth={2}
          strokeLinecap="round"
        />

        {/* Lower teeth */}
        <path
          d={`M 72 ${lowerLipY - 4} L 72 ${lowerLipY - 14} L 79 ${lowerLipY - 14} L 79 ${lowerLipY - 2}`}
          fill="var(--mk-surface)"
          stroke="var(--mk-ink-muted)"
          strokeWidth={1.4}
        />

        {/* Tongue body */}
        <path
          d={tonguePath}
          fill="var(--mk-accent-soft)"
          stroke="var(--mk-accent)"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />

        {/* Active articulation point / vowel height marker */}
        <circle
          cx={target.x}
          cy={target.y}
          r={5}
          fill="var(--mk-accent)"
        />
        <circle
          cx={target.x}
          cy={target.y}
          r={9}
          fill="none"
          stroke="var(--mk-accent)"
          strokeWidth={1.3}
          strokeOpacity={0.55}
        />

        {/* Nasal airflow arrow (for nasal vowels & nasal consonants) */}
        {articulation.nasalFlow && (
          <g>
            <path
              d="M 208 134 C 216 96, 206 54, 150 48 C 108 44, 78 58, 46 72"
              fill="none"
              stroke="var(--mk-good)"
              strokeWidth={2}
              strokeDasharray="4 3"
              strokeLinecap="round"
            />
            <polygon points="40,74 50,66 52,76" fill="var(--mk-good)" />
            <text x="116" y="34" fontSize="9.5" fontWeight="600" fill="var(--mk-good)">
              Nasal airflow
            </text>
          </g>
        )}

        {/* Oral airflow path */}
        {!isBilabial && (
          <g>
            <path
              d={`M 212 152 Q 204 114 156 ${Math.max(88, target.y - 14)} Q 108 ${Math.max(94, target.y - 10)} 36 ${lowerLipY - 10}`}
              fill="none"
              stroke="var(--mk-warn)"
              strokeWidth={1.6}
              strokeDasharray={articulation.manner === 'fricative' ? '2 2' : '5 3'}
              strokeLinecap="round"
              strokeOpacity={0.85}
            />
            <polygon
              points={`30,${lowerLipY - 10} 40,${lowerLipY - 14} 40,${lowerLipY - 6}`}
              fill="var(--mk-warn)"
            />
          </g>
        )}

        {/* Lip posture badge (left) */}
        <g transform="translate(12, 148)">
          <rect
            x="0"
            y="0"
            width="52"
            height="36"
            rx="8"
            fill="var(--mk-surface)"
            stroke="var(--mk-hairline-strong)"
          />
          {isRounded ? (
            <ellipse cx="26" cy="14" rx="7" ry="7" fill="none" stroke="var(--mk-accent)" strokeWidth="2.2" />
          ) : articulation.lipRounding === 'spread' ? (
            <path d="M 13 14 Q 26 19 39 14 Q 26 11 13 14" fill="none" stroke="var(--mk-accent)" strokeWidth="2" />
          ) : (
            <line x1="15" y1="14" x2="37" y2="14" stroke="var(--mk-ink-muted)" strokeWidth="2" strokeLinecap="round" />
          )}
          <text x="26" y="30" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="var(--mk-ink-muted)">
            {isRounded ? 'Rounded' : articulation.lipRounding === 'spread' ? 'Spread' : 'Neutral'}
          </text>
        </g>

        {/* Vocal folds / voicing indicator (bottom right) */}
        <g transform="translate(184, 194)">
          <rect
            x="0"
            y="0"
            width="124"
            height="26"
            rx="13"
            fill="var(--mk-surface)"
            stroke={articulation.voicing === 'voiced' ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)'}
          />
          {articulation.voicing === 'voiced' ? (
            <path
              d="M 12 13 Q 16 7 20 13 T 28 13 T 36 13"
              fill="none"
              stroke="var(--mk-accent)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : (
            <line x1="12" y1="13" x2="34" y2="13" stroke="var(--mk-ink-faint)" strokeWidth="2" strokeDasharray="3 3" />
          )}
          <text x="44" y="16.5" fontSize="9.5" fontWeight="600" fill="var(--mk-ink)">
            {articulation.voicing === 'voiced' ? 'Voiced (buzz)' : 'Voiceless'}
          </text>
        </g>

        {/* Subtle anatomical labels */}
        <text x="118" y="64" fontSize="8.5" fill="var(--mk-ink-faint)">
          Hard palate
        </text>
        <text x="184" y="64" fontSize="8.5" fill="var(--mk-ink-faint)">
          Velum
        </text>
        <text x="132" y="182" fontSize="9" fontWeight="600" fill="var(--mk-ink-muted)">
          Tongue
        </text>
      </svg>

      <figcaption className="mt-4 pt-3 border-t mk-hairline grid gap-2 sm:grid-cols-3 text-xs">
        <div>
          <span className="block font-semibold" style={FAINT}>
            Place / Height
          </span>
          <span style={MUTED}>
            {articulation.kind === 'consonant'
              ? formatPlaceLabel(articulation.place)
              : `${articulation.tongueHeight} · ${articulation.tongueFrontness}`}
          </span>
        </div>
        <div>
          <span className="block font-semibold" style={FAINT}>
            Lip shape
          </span>
          <span style={MUTED}>{formatLipLabel(articulation.lipRounding)}</span>
        </div>
        <div>
          <span className="block font-semibold" style={FAINT}>
            Airflow &amp; Voice
          </span>
          <span style={MUTED}>
            {articulation.nasalFlow ? 'Nasal + oral' : 'Oral only'} · {articulation.voicing}
          </span>
        </div>
      </figcaption>
    </figure>
  );
}
