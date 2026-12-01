import type { ReactNode } from 'react';

export const CLASSIC_ARTWORK: Record<string, () => ReactNode> = {
  'avoir-le-cafard': () => (
    <>
      {/* Raincloud */}
      <path
        d="M72 54c-11 0-20-8-20-18s9-18 20-18c3 0 6 1 9 2 4-8 12-13 22-13 13 0 24 10 24 22 9 2 15 9 15 17 0 10-8 17-19 17H72z"
        fill="var(--mk-accent-soft)"
        stroke="var(--mk-accent)"
        strokeWidth="2.5"
      />
      <path d="M72 64l-4 12M94 64l-4 14M116 64l-4 12M138 64l-4 10" stroke="var(--mk-accent)" strokeWidth="2.2" strokeLinecap="round" />
      {/* Little melancholic beetle (cafard) on a leaf */}
      <ellipse cx="148" cy="116" rx="22" ry="14" fill="var(--mk-surface)" stroke="var(--mk-ink)" strokeWidth="2.5" />
      <path d="M126 116c-8 0-14-4-16-9M128 106c-6-6-11-9-17-9" stroke="var(--mk-ink)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M138 103v26M148 102v28" stroke="var(--mk-ink-muted)" strokeWidth="2" strokeLinecap="round" />
      <path d="M134 128l-6 10M150 130l-2 10M162 126l6 10" stroke="var(--mk-ink)" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="131" cy="113" r="2.2" fill="var(--mk-ink)" />
      {/* Sad thought squiggle */}
      <path d="M174 88c6-5 14-5 19 0" fill="none" stroke="var(--mk-warn)" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),

  'couter-les-yeux-de-la-tete': () => (
    <>
      {/* Price tag */}
      <path
        d="M46 56l44-24h86a10 10 0 0 1 10 10v68a10 10 0 0 1-10 10H90L46 96V56z"
        fill="var(--mk-surface)"
        stroke="var(--mk-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="66" cy="76" r="6" fill="var(--mk-bg)" stroke="var(--mk-accent)" strokeWidth="2.5" />
      {/* Two wide eyes inside price tag */}
      <ellipse cx="114" cy="74" rx="16" ry="12" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.5" />
      <circle cx="114" cy="74" r="5.5" fill="var(--mk-accent)" />
      <ellipse cx="154" cy="74" rx="16" ry="12" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.5" />
      <circle cx="154" cy="74" r="5.5" fill="var(--mk-accent)" />
      {/* Euro coin badges */}
      <circle cx="176" cy="118" r="16" fill="var(--mk-warn)" fillOpacity="0.2" stroke="var(--mk-warn)" strokeWidth="2.5" />
      <text x="176" y="123" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--mk-warn)">
        €
      </text>
      <path d="M98 100h70" stroke="var(--mk-bad)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 4" />
    </>
  ),

  'poser-un-lapin': () => (
    <>
      {/* Bench */}
      <rect x="44" y="114" width="152" height="10" rx="4" fill="var(--mk-accent-soft)" stroke="var(--mk-ink)" strokeWidth="2.5" />
      <path d="M62 124v18M178 124v18" stroke="var(--mk-ink)" strokeWidth="3" strokeLinecap="round" />
      {/* Cute rabbit sitting alone */}
      <ellipse cx="106" cy="96" rx="18" ry="16" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.5" />
      <circle cx="108" cy="72" r="13" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.5" />
      <ellipse cx="101" cy="48" rx="4.5" ry="15" transform="rotate(-10 101 48)" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.4" />
      <ellipse cx="115" cy="48" rx="4.5" ry="15" transform="rotate(10 115 48)" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.4" />
      <circle cx="113" cy="70" r="2" fill="var(--mk-ink)" />
      <circle cx="88" cy="102" r="6" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.2" />
      {/* Clock showing waiting */}
      <circle cx="166" cy="64" r="20" fill="var(--mk-surface)" stroke="var(--mk-bad)" strokeWidth="2.5" />
      <path d="M166 52v13l9 5" fill="none" stroke="var(--mk-bad)" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),

  'tomber-dans-les-pommes': () => (
    <>
      {/* Dizzy swirl */}
      <path
        d="M84 42c16-10 38-6 42 10 3 12-10 22-22 18-9-3-12-14-5-20"
        fill="none"
        stroke="var(--mk-accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Three tumbled apples */}
      <g>
        <path
          d="M72 96c-12 0-20 10-20 22 0 13 9 22 20 22 5 0 8-2 10-2s5 2 10 2c11 0 20-9 20-22 0-12-8-22-20-22-4 0-7 2-10 2s-6-2-10-2z"
          fill="var(--mk-bad)"
          fillOpacity="0.22"
          stroke="var(--mk-bad)"
          strokeWidth="2.5"
        />
        <path d="M82 96c1-8 5-13 10-15" fill="none" stroke="var(--mk-good)" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      <g transform="translate(68 8) rotate(14 140 112)">
        <path
          d="M126 96c-10 0-18 8-18 19 0 11 8 19 18 19 4 0 7-2 9-2s5 2 9 2c10 0 18-8 18-19 0-11-8-19-18-19-4 0-6 2-9 2s-5-2-9-2z"
          fill="var(--mk-good)"
          fillOpacity="0.2"
          stroke="var(--mk-good)"
          strokeWidth="2.5"
        />
        <path d="M135 96c1-7 4-11 8-12" fill="none" stroke="var(--mk-good)" strokeWidth="2.3" strokeLinecap="round" />
      </g>
      <path d="M166 56l6 10M176 48l-8 6M56 70l8 6" stroke="var(--mk-warn)" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),

  'avoir-un-coup-de-foudre': () => (
    <>
      {/* Heart */}
      <path
        d="M120 134s-44-27-44-58c0-16 12-28 27-28 9 0 14 5 17 10 3-5 8-10 17-10 15 0 27 12 27 28 0 31-44 58-44 58z"
        fill="var(--mk-bad)"
        fillOpacity="0.18"
        stroke="var(--mk-bad)"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Lightning bolt striking through */}
      <path
        d="M138 20l-26 46h22l-18 44 40-52h-22l18-38z"
        fill="var(--mk-warn)"
        fillOpacity="0.3"
        stroke="var(--mk-warn)"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Electric sparks */}
      <path d="M62 60l10 4M176 62l-10 5M68 106l9-4M172 106l-9-4" stroke="var(--mk-accent)" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),

  'donner-sa-langue-au-chat': () => (
    <>
      {/* Cat silhouette */}
      <path
        d="M72 132V82l-10-30 22 14h28l22-14-10 30v50H72z"
        fill="var(--mk-surface)"
        stroke="var(--mk-ink)"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx="88" cy="86" r="3" fill="var(--mk-ink)" />
      <circle cx="108" cy="86" r="3" fill="var(--mk-ink)" />
      <path d="M95 96l3 4 3-4" fill="none" stroke="var(--mk-ink)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M64 90h14M62 98h16M118 90h14M118 98h16" stroke="var(--mk-ink-muted)" strokeWidth="2" strokeLinecap="round" />
      {/* Speech bubble with question mark */}
      <rect x="138" y="34" width="58" height="44" rx="14" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.5" />
      <path d="M150 78l-10 14 18-14" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.5" strokeLinejoin="round" />
      <text x="167" y="64" textAnchor="middle" fontSize="24" fontWeight="700" fill="var(--mk-accent)">
        ?
      </text>
    </>
  ),

  'faire-la-grasse-matinee': () => (
    <>
      {/* Cozy bed / pillow */}
      <rect x="44" y="96" width="152" height="32" rx="12" fill="var(--mk-accent-soft)" stroke="var(--mk-ink)" strokeWidth="2.5" />
      <rect x="52" y="78" width="44" height="22" rx="10" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.5" />
      <path d="M96 96c22-14 78-12 94 0" fill="var(--mk-card)" stroke="var(--mk-accent)" strokeWidth="2.5" />
      {/* Warm late-morning sun */}
      <circle cx="168" cy="46" r="16" fill="var(--mk-warn)" fillOpacity="0.25" stroke="var(--mk-warn)" strokeWidth="2.5" />
      <path d="M168 22v6M168 64v6M144 46h6M186 46h6M151 29l4 4M181 59l4 4" stroke="var(--mk-warn)" strokeWidth="2.2" strokeLinecap="round" />
      {/* Zzz */}
      <text x="114" y="60" fontSize="18" fontWeight="700" fill="var(--mk-accent)">
        Zzz
      </text>
    </>
  ),

  'etre-dans-la-lune': () => (
    <>
      {/* Stars */}
      <circle cx="62" cy="44" r="3" fill="var(--mk-warn)" />
      <circle cx="182" cy="48" r="3.5" fill="var(--mk-warn)" />
      <circle cx="174" cy="118" r="2.5" fill="var(--mk-accent)" />
      <path d="M74 114l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="var(--mk-accent)" />
      {/* Crescent moon */}
      <path
        d="M138 30c-30 4-50 30-46 60 4 30 30 50 60 46 13-2 24-8 32-17-22 4-44-10-49-33-5-21 5-42 23-52-6-3-13-5-20-4z"
        fill="var(--mk-warn)"
        fillOpacity="0.22"
        stroke="var(--mk-warn)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Daydreamer cloud puff */}
      <circle cx="132" cy="84" r="10" fill="var(--mk-card)" stroke="var(--mk-ink)" strokeWidth="2.4" />
      <path d="M120 112c0-10 8-16 16-16s14 6 14 16" fill="var(--mk-accent-soft)" stroke="var(--mk-ink)" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),

  'avoir-la-peche': () => (
    <>
      {/* Glowing radiant peach */}
      <path
        d="M84 48c-22 8-32 32-24 56 8 22 28 32 54 34 26-2 46-12 54-34 8-24-2-48-24-56-12-4-22 0-30 6-8-6-18-10-30-6z"
        fill="var(--mk-warn)"
        fillOpacity="0.24"
        stroke="var(--mk-warn)"
        strokeWidth="2.8"
      />
      <path d="M114 54c0 22 4 44 0 82" fill="none" stroke="var(--mk-warn)" strokeWidth="2" strokeLinecap="round" />
      {/* Leaf */}
      <path
        d="M114 50c8-18 28-24 38-14-6 14-20 20-38 14z"
        fill="var(--mk-good)"
        fillOpacity="0.25"
        stroke="var(--mk-good)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Energy rays */}
      <path d="M44 76h10M176 76h10M54 44l8 6M176 44l-8 6M56 116l8-6M174 116l-8-6" stroke="var(--mk-good)" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),

  'couper-la-poire-en-deux': () => (
    <>
      {/* Left half of pear */}
      <path
        d="M108 38c-10 2-14 14-14 26 0 12-16 20-16 40 0 18 14 30 30 30V38z"
        fill="var(--mk-good)"
        fillOpacity="0.22"
        stroke="var(--mk-good)"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Right half of pear */}
      <path
        d="M132 38c10 2 14 14 14 26 0 12 16 20 16 40 0 18-14 30-30 30V38z"
        fill="var(--mk-good)"
        fillOpacity="0.22"
        stroke="var(--mk-good)"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Clean dashed split line */}
      <path d="M120 24v116" stroke="var(--mk-accent)" strokeWidth="2.4" strokeDasharray="5 5" strokeLinecap="round" />
      {/* Equal arrows */}
      <path d="M56 84h14M170 84h14" stroke="var(--mk-ink-muted)" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),

  'appeler-un-chat-un-chat': () => (
    <>
      {/* Cat */}
      <path
        d="M58 124V78l-8-24 18 12h24l18-12-8 24v46H58z"
        fill="var(--mk-surface)"
        stroke="var(--mk-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="72" cy="82" r="2.6" fill="var(--mk-ink)" />
      <circle cx="88" cy="82" r="2.6" fill="var(--mk-ink)" />
      {/* Equals arrow */}
      <path d="M114 86h22M130 80l6 6-6 6" fill="none" stroke="var(--mk-accent)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* Tag saying CHAT */}
      <rect x="144" y="64" width="58" height="44" rx="10" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.5" />
      <text x="173" y="92" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--mk-accent)">
        CHAT
      </text>
    </>
  ),

  'avoir-du-pain-sur-la-planche': () => (
    <>
      {/* Wooden board */}
      <path
        d="M44 114h128l18-10h14a6 6 0 0 1 0 12h-14l-18 12H44a8 8 0 0 1 0-14z"
        fill="var(--mk-surface)"
        stroke="var(--mk-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Stacked baguettes / loaves */}
      <rect x="54" y="84" width="110" height="24" rx="12" fill="var(--mk-warn)" fillOpacity="0.22" stroke="var(--mk-warn)" strokeWidth="2.5" />
      <path d="M76 86l8 18M104 86l8 18M132 86l8 18" stroke="var(--mk-warn)" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="64" y="56" width="94" height="24" rx="12" fill="var(--mk-warn)" fillOpacity="0.22" stroke="var(--mk-warn)" strokeWidth="2.5" />
      <path d="M88 58l8 18M116 58l8 18" stroke="var(--mk-warn)" strokeWidth="2.2" strokeLinecap="round" />
      {/* Checklist mark */}
      <path d="M168 38l8 8 16-16" fill="none" stroke="var(--mk-accent)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  'mettre-les-pieds-dans-le-plat': () => (
    <>
      {/* Big serving platter */}
      <ellipse cx="120" cy="116" rx="76" ry="20" fill="var(--mk-surface)" stroke="var(--mk-ink)" strokeWidth="2.5" />
      <ellipse cx="120" cy="114" rx="54" ry="11" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2" />
      {/* Two shoes stepping right in */}
      <path
        d="M84 44v46c0 8-16 14-16 22h32V44"
        fill="var(--mk-card)"
        stroke="var(--mk-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M140 36v52c0 8 16 14 16 22h-32V36"
        fill="var(--mk-card)"
        stroke="var(--mk-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Splash lines */}
      <path d="M56 96l-10-10M184 96l10-10M62 82l-12-4M178 82l12-4" stroke="var(--mk-bad)" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),

  'raconter-des-salades': () => (
    <>
      {/* Salad bowl */}
      <path
        d="M58 88h124c-4 32-26 48-62 48s-58-16-62-48z"
        fill="var(--mk-surface)"
        stroke="var(--mk-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Salad leaves */}
      <circle cx="88" cy="76" r="18" fill="var(--mk-good)" fillOpacity="0.22" stroke="var(--mk-good)" strokeWidth="2.5" />
      <circle cx="120" cy="70" r="22" fill="var(--mk-good)" fillOpacity="0.25" stroke="var(--mk-good)" strokeWidth="2.5" />
      <circle cx="152" cy="76" r="18" fill="var(--mk-good)" fillOpacity="0.22" stroke="var(--mk-good)" strokeWidth="2.5" />
      {/* Tall-tale speech bubbles */}
      <rect x="64" y="24" width="44" height="24" rx="8" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2.2" />
      <text x="86" y="40" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--mk-accent)">
        blah!
      </text>
      <rect x="136" y="28" width="46" height="24" rx="8" fill="var(--mk-warn)" fillOpacity="0.2" stroke="var(--mk-warn)" strokeWidth="2.2" />
      <text x="159" y="44" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--mk-warn)">
        ?!
      </text>
    </>
  ),
};
