import type { ReactNode } from 'react';

export const SLANG_VERLAN_ARTWORK: Record<string, () => ReactNode> = {
  kiffer: () => (
    <>
      {/* Headphones + floating hearts/notes */}
      <path d="M68 92v-8a52 52 0 0 1 104 0v8" fill="none" stroke="var(--mk-ink)" strokeWidth="4" strokeLinecap="round" />
      <rect x="56" y="84" width="20" height="36" rx="10" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.6" />
      <rect x="164" y="84" width="20" height="36" rx="10" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.6" />
      {/* Heart + sparkle */}
      <path
        d="M120 110s-22-14-22-28c0-8 6-14 13-14 4 0 7 2 9 5 2-3 5-5 9-5 7 0 13 6 13 14 0 14-22 28-22 28z"
        fill="var(--mk-good)"
        fillOpacity="0.24"
        stroke="var(--mk-good)"
        strokeWidth="2.5"
      />
      <circle cx="156" cy="54" r="3" fill="var(--mk-warn)" />
      <circle cx="84" cy="54" r="3" fill="var(--mk-warn)" />
    </>
  ),

  galerer: () => (
    <>
      {/* Steep wavy uphill + tiny boat oar */}
      <path
        d="M36 124c28-14 54-4 82-22 26-16 48-34 86-42"
        fill="none"
        stroke="var(--mk-warn)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Boat */}
      <path
        d="M90 88l42-14-6 18-32 10-4-14z"
        fill="var(--mk-surface)"
        stroke="var(--mk-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Oar */}
      <path d="M114 82l18 32" stroke="var(--mk-accent)" strokeWidth="2.8" strokeLinecap="round" />
      {/* Sweat drops */}
      <path d="M84 52c0 6-6 9-6 9s-6-3-6-9a6 6 0 0 1 12 0z" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2" />
      <text x="162" y="120" fontSize="14" fontWeight="700" fill="var(--mk-ink-muted)">
        ouf…
      </text>
    </>
  ),

  'avoir-la-flemme': () => (
    <>
      {/* Slumped sofa cushion + remote / battery at 5% */}
      <path
        d="M52 108c0-18 14-28 36-28h64c22 0 36 10 36 28v18H52v-18z"
        fill="var(--mk-surface)"
        stroke="var(--mk-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Low battery icon floating above */}
      <rect x="92" y="42" width="52" height="24" rx="5" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.4" />
      <rect x="144" y="49" width="5" height="10" rx="2" fill="var(--mk-ink)" />
      <rect x="97" y="47" width="10" height="14" rx="2" fill="var(--mk-bad)" />
      <path d="M156 84c10-6 18-6 24 0" fill="none" stroke="var(--mk-ink-muted)" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),

  bosser: () => (
    <>
      {/* Desk laptop + coffee mug + stacked books */}
      <rect x="44" y="116" width="152" height="10" rx="4" fill="var(--mk-surface)" stroke="var(--mk-ink)" strokeWidth="2.4" />
      <rect x="74" y="64" width="76" height="50" rx="6" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.5" />
      <path d="M88 80h46M88 92h34M88 102h22" stroke="var(--mk-accent)" strokeWidth="2.4" strokeLinecap="round" />
      {/* Mug */}
      <rect x="162" y="88" width="22" height="26" rx="4" fill="var(--mk-warn)" fillOpacity="0.24" stroke="var(--mk-warn)" strokeWidth="2.4" />
      <path d="M184 94h6a4 4 0 0 1 0 12h-6" fill="none" stroke="var(--mk-warn)" strokeWidth="2.2" />
      <path d="M168 78c0-6 6-8 6-14M177 78c0-6 6-8 6-14" fill="none" stroke="var(--mk-ink-muted)" strokeWidth="2" strokeLinecap="round" />
    </>
  ),

  bouffer: () => (
    <>
      {/* Burger / feast plate */}
      <path d="M56 122h128" stroke="var(--mk-ink)" strokeWidth="3" strokeLinecap="round" />
      {/* Top bun */}
      <path d="M78 78c0-18 18-30 42-30s42 12 42 30H78z" fill="var(--mk-warn)" fillOpacity="0.26" stroke="var(--mk-warn)" strokeWidth="2.5" />
      {/* Lettuce wave */}
      <path d="M74 88c10-6 18 6 28 0s18 6 28 0 18 6 28 0" fill="none" stroke="var(--mk-good)" strokeWidth="3" strokeLinecap="round" />
      {/* Bottom bun */}
      <rect x="78" y="96" width="84" height="18" rx="8" fill="var(--mk-warn)" fillOpacity="0.22" stroke="var(--mk-warn)" strokeWidth="2.5" />
      {/* Fork & knife accents */}
      <path d="M52 54v48M188 54v48" stroke="var(--mk-ink-muted)" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),

  'se-prendre-la-tete': () => (
    <>
      {/* Head profile with tangled spiral above */}
      <circle cx="120" cy="98" r="28" fill="var(--mk-surface)" stroke="var(--mk-ink)" strokeWidth="2.5" />
      <path
        d="M100 50c8-12 28-14 38-2 8 10-2 22-14 18-10-3-8-14 2-14"
        fill="none"
        stroke="var(--mk-bad)"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Two hands/brackets pressing temples */}
      <path d="M80 86c-8 6-8 20 0 26M160 86c8 6 8 20 0 26" fill="none" stroke="var(--mk-accent)" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M110 106h20" stroke="var(--mk-ink-muted)" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),

  'trop-style': () => (
    <>
      {/* Cool sunglasses + starburst */}
      <rect x="52" y="64" width="56" height="36" rx="12" fill="var(--mk-accent-soft)" stroke="var(--mk-ink)" strokeWidth="2.8" />
      <rect x="132" y="64" width="56" height="36" rx="12" fill="var(--mk-accent-soft)" stroke="var(--mk-ink)" strokeWidth="2.8" />
      <path d="M108 76h24" stroke="var(--mk-ink)" strokeWidth="3" strokeLinecap="round" />
      <path d="M64 74l14 14M144 74l14 14" stroke="var(--mk-accent)" strokeWidth="2.4" strokeLinecap="round" />
      {/* Starburst */}
      <path d="M120 26l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="var(--mk-warn)" />
      <path d="M178 112l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="var(--mk-good)" />
    </>
  ),

  // ── Verlan (7) ───────────────────────────────────────────────────────────────
  ouf: () => (
    <>
      {/* Flipped arrow cycle: FOU <-> OUF */}
      <rect x="44" y="42" width="66" height="38" rx="12" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" strokeWidth="2.2" />
      <text x="77" y="67" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--mk-ink-muted)">
        FOU
      </text>
      <rect x="130" y="80" width="66" height="42" rx="12" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.8" />
      <text x="163" y="108" textAnchor="middle" fontSize="20" fontWeight="700" fill="var(--mk-accent)">
        OUF!
      </text>
      <path d="M120 56c18 0 28 8 32 18" fill="none" stroke="var(--mk-warn)" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M146 68l6 7 6-7" fill="none" stroke="var(--mk-warn)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  relou: () => (
    <>
      {/* Heavy barbell / dumbbell flipped */}
      <path d="M68 94h104" stroke="var(--mk-ink)" strokeWidth="4" strokeLinecap="round" />
      <rect x="48" y="70" width="16" height="48" rx="6" fill="var(--mk-bad)" fillOpacity="0.24" stroke="var(--mk-bad)" strokeWidth="2.5" />
      <rect x="176" y="70" width="16" height="48" rx="6" fill="var(--mk-bad)" fillOpacity="0.24" stroke="var(--mk-bad)" strokeWidth="2.5" />
      <text x="120" y="54" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--mk-ink-muted)">
        LOURD → RELOU
      </text>
    </>
  ),

  chelou: () => (
    <>
      {/* Magnifying glass over mysterious eyes */}
      <ellipse cx="96" cy="76" rx="16" ry="11" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.4" />
      <circle cx="101" cy="76" r="4.5" fill="var(--mk-accent)" />
      <ellipse cx="136" cy="76" rx="16" ry="11" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.4" />
      <circle cx="141" cy="76" r="4.5" fill="var(--mk-accent)" />
      {/* Magnifier */}
      <circle cx="142" cy="78" r="32" fill="none" stroke="var(--mk-warn)" strokeWidth="2.8" />
      <path d="M165 101l24 24" stroke="var(--mk-warn)" strokeWidth="4" strokeLinecap="round" />
      <text x="72" y="128" fontSize="13" fontWeight="700" fill="var(--mk-ink-muted)">
        LOUCHE → CHELOU
      </text>
    </>
  ),

  meuf: () => (
    <>
      {/* Twin overlapping portrait badges */}
      <circle cx="96" cy="64" r="18" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.5" />
      <path d="M68 124c0-18 12-28 28-28s28 10 28 28" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="132" y="56" width="64" height="46" rx="12" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.4" />
      <text x="164" y="75" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink-muted)">
        FEMME
      </text>
      <text x="164" y="93" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--mk-accent)">
        → MEUF
      </text>
    </>
  ),

  teuf: () => (
    <>
      {/* Disco ball / party confetti */}
      <path d="M120 20v22" stroke="var(--mk-ink-muted)" strokeWidth="2.2" />
      <circle cx="120" cy="66" r="24" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.6" />
      <path d="M96 66h48M120 42v48" stroke="var(--mk-accent)" strokeWidth="1.8" />
      <ellipse cx="120" cy="66" rx="12" ry="24" fill="none" stroke="var(--mk-accent)" strokeWidth="1.8" />
      {/* Confetti */}
      <path d="M62 52l12 8M178 52l-12 8M56 98l14-4M184 98l-14-4" stroke="var(--mk-warn)" strokeWidth="2.8" strokeLinecap="round" />
      <text x="120" y="124" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--mk-good)">
        FÊTE → TEUF
      </text>
    </>
  ),

  venere: () => (
    <>
      {/* Steam puffs + spiky anger symbol */}
      <path
        d="M120 42l12 20 22-6-10 20 18 14-22 6 4 22-24-12-24 12 4-22-22-6 18-14-10-20 22 6z"
        fill="var(--mk-bad)"
        fillOpacity="0.2"
        stroke="var(--mk-bad)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <text x="120" y="88" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--mk-bad)">
        GRR!
      </text>
      <text x="120" y="136" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--mk-ink-muted)">
        ÉNERVÉ → VÉNÈRE
      </text>
    </>
  ),

  stromae: () => (
    <>
      {/* Two interlocking syllable tiles swapping */}
      <rect x="44" y="40" width="68" height="32" rx="8" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" strokeWidth="2.2" />
      <text x="78" y="61" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--mk-ink-muted)">
        MAES
      </text>
      <rect x="128" y="40" width="68" height="32" rx="8" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" strokeWidth="2.2" />
      <text x="162" y="61" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--mk-ink-muted)">
        TRO
      </text>
      {/* Crossed swap arrows */}
      <path d="M84 76l72 22M156 76l-72 22" stroke="var(--mk-warn)" strokeWidth="2.4" strokeLinecap="round" />
      {/* Result tiles */}
      <rect x="44" y="102" width="68" height="34" rx="8" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.5" />
      <text x="78" y="124" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--mk-accent)">
        STRO
      </text>
      <rect x="128" y="102" width="68" height="34" rx="8" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.5" />
      <text x="162" y="124" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--mk-accent)">
        MAE
      </text>
    </>
  ),
};
