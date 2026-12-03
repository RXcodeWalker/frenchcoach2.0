import { useId } from 'react';
import type { PrepositionDiagramKind } from '../../../data/reference/prepositions/types';
import { MUTED } from '../../publicContent/styles';

interface PrepositionDiagramProps {
  kind: PrepositionDiagramKind;
  title: string;
  caption: string;
}

const DIAGRAM_METADATA: Record<PrepositionDiagramKind, { label: string; desc: string }> = {
  'a-vs-de': {
    label: 'Direction vs Origin',
    desc: 'Directional diagram showing à pointing toward a target or recipient and de moving away from an origin or showing possession.',
  },
  'en-vs-dans': {
    label: 'Abstract State vs Enclosed Space',
    desc: 'Contrast diagram comparing open, bare-noun en for states and time taken against enclosed dans with an article or future countdown.',
  },
  'chez-vs-a': {
    label: 'People vs Buildings',
    desc: 'Comparison between chez for homes, people, and shopkeepers and à for public buildings and institutions.',
  },
  'pour-vs-par': {
    label: 'Goal vs Channel',
    desc: 'Path diagram contrasting pour aiming toward a goal or recipient with par passing through a route, method, or passive agent.',
  },
  'countries-cities': {
    label: 'Place-Name Compass',
    desc: 'Four-quadrant guide showing à for cities, en for feminine or vowel-initial countries, au for masculine consonant countries, and aux for plural countries.',
  },
  transport: {
    label: 'Cabin vs Open Ride',
    desc: 'Transport diagram separating enclosed cabin vehicles with en (en train, en voiture) from open riding or walking with à (à vélo, à pied).',
  },
  timeline: {
    label: 'Time-Marker Axis',
    desc: 'Timeline anchored at Now comparing il y a, pendant, depuis, dans, pour, and en.',
  },
  'spatial-box': {
    label: 'Spatial Landmarks',
    desc: 'Spatial box diagram illustrating sur, sous, devant, derrière, dans, entre, à côté de, and en face de.',
  },
  'verb-bridge-a': {
    label: 'Verb + à Bridge',
    desc: 'Flow diagram showing verbs bridging via à, au, or aux to nouns or infinitives.',
  },
  'verb-bridge-de': {
    label: 'Verb + de Bridge',
    desc: 'Flow diagram showing verbs bridging via de, d’, du, or des to nouns or infinitives.',
  },
  'meaning-fork': {
    label: 'Meaning Fork (à vs de)',
    desc: 'Branching diagram showing how penser, jouer, manquer, and servir change meaning between à and de.',
  },
  'zero-prep': {
    label: 'Direct Object Link',
    desc: 'Diagram showing transitive verbs like chercher, attendre, écouter, regarder, and payer connecting directly to their objects without pour or à.',
  },
  contractions: {
    label: 'Contraction Matrix',
    desc: 'Four-way table showing à+le=au, à+les=aux, de+le=du, de+les=des while à la, à l’, de la, and de l’ stay separate.',
  },
  'avant-devant': {
    label: 'Time Axis vs Space Axis',
    desc: 'Parallel comparison separating temporal avant and après from physical devant and derrière.',
  },
  'calendar-clock': {
    label: 'Calendar & Clock Guide',
    desc: 'Calendar and clock visual showing en for months and three seasons, au printemps, à for clock times, and le for weekly routines.',
  },
  'adjective-bridge': {
    label: 'Adjective Construction Split',
    desc: 'Three-track diagram contrasting c’est + adj + à, il est + adj + de, and feeling adjectives with de or prêt à.',
  },
};

function renderDiagramBody(kind: PrepositionDiagramKind, arrowAccentId: string, arrowGoodId: string) {
  switch (kind) {
    case 'a-vs-de':
      return (
        <g>
          {/* Track 1: à */}
          <rect x="20" y="20" width="520" height="82" rx="14" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" />
          <circle cx="74" cy="61" r="22" fill="var(--mk-card)" stroke="var(--mk-hairline-strong)" strokeWidth="1.5" />
          <text x="74" y="65" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--mk-ink)">
            Moi
          </text>
          <path d="M 104 61 L 258 61" stroke="var(--mk-accent)" strokeWidth="2.6" markerEnd={`url(#${arrowAccentId})`} />
          <rect x="150" y="39" width="66" height="24" rx="12" fill="var(--mk-accent-strong)" />
          <text x="183" y="55" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-accent-ink)">
            à
          </text>
          <rect x="276" y="34" width="246" height="54" rx="12" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="1.5" />
          <text x="399" y="57" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--mk-ink)">
            à Paris · à l’école · à Paul
          </text>
          <text x="399" y="75" textAnchor="middle" fontSize="10.5" fill="var(--mk-ink-muted)">
            Destination · Location · Recipient
          </text>

          {/* Track 2: de */}
          <rect x="20" y="118" width="520" height="82" rx="14" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" />
          <rect x="38" y="132" width="246" height="54" rx="12" fill="var(--mk-card)" stroke="var(--mk-good)" strokeWidth="1.5" />
          <text x="161" y="155" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--mk-ink)">
            de Lyon · de Paul · de thé
          </text>
          <text x="161" y="173" textAnchor="middle" fontSize="10.5" fill="var(--mk-ink-muted)">
            Origin · Possession · Contents
          </text>
          <path d="M 294 159 L 448 159" stroke="var(--mk-good)" strokeWidth="2.6" markerEnd={`url(#${arrowGoodId})`} />
          <rect x="338" y="137" width="66" height="24" rx="12" fill="var(--mk-good)" />
          <text x="371" y="153" textAnchor="middle" fontSize="12" fontWeight="700" fill="#FFFFFF">
            de
          </text>
          <circle cx="486" cy="159" r="24" fill="var(--mk-card)" stroke="var(--mk-hairline-strong)" strokeWidth="1.5" />
          <text x="486" y="163" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--mk-ink)">
            Nom
          </text>
        </g>
      );

    case 'en-vs-dans':
      return (
        <g>
          {/* Left: Open aura en */}
          <rect x="20" y="20" width="250" height="180" rx="16" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="1.6" strokeDasharray="6 4" />
          <rect x="97" y="34" width="96" height="28" rx="14" fill="var(--mk-accent-strong)" />
          <text x="145" y="52" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--mk-accent-ink)">
            en (open)
          </text>
          <rect x="44" y="78" width="202" height="30" rx="8" fill="var(--mk-card)" stroke="var(--mk-hairline-strong)" />
          <text x="145" y="97" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            en classe · en français
          </text>
          <rect x="44" y="118" width="202" height="30" rx="8" fill="var(--mk-card)" stroke="var(--mk-hairline-strong)" />
          <text x="145" y="137" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            en 20 minutes (speed)
          </text>
          <text x="145" y="176" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--mk-accent)">
            Bare noun · No le / la / un
          </text>

          {/* Right: Enclosed box dans */}
          <rect x="290" y="20" width="250" height="180" rx="16" fill="var(--mk-surface)" stroke="var(--mk-good)" strokeWidth="2.2" />
          <rect x="360" y="34" width="110" height="28" rx="14" fill="var(--mk-good)" />
          <text x="415" y="52" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">
            dans (inside)
          </text>
          <rect x="314" y="78" width="202" height="30" rx="8" fill="var(--mk-card)" stroke="var(--mk-good)" />
          <text x="415" y="97" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            dans le sac · dans ma poche
          </text>
          <rect x="314" y="118" width="202" height="30" rx="8" fill="var(--mk-card)" stroke="var(--mk-good)" />
          <text x="415" y="137" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            dans 20 minutes (future)
          </text>
          <text x="415" y="176" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--mk-good)">
            With article · Future countdown
          </text>
        </g>
      );

    case 'chez-vs-a':
      return (
        <g>
          {/* Left: chez */}
          <rect x="20" y="20" width="250" height="180" rx="16" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="1.6" />
          {/* House icon */}
          <path d="M 118 64 L 145 40 L 172 64 L 172 90 L 118 90 Z" fill="var(--mk-card)" stroke="var(--mk-accent)" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="145" cy="69" r="6" fill="var(--mk-accent)" />
          <path d="M 135 86 Q 145 77 155 86" fill="none" stroke="var(--mk-accent)" strokeWidth="2" strokeLinecap="round" />
          <text x="145" y="116" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--mk-ink)">
            chez + person
          </text>
          <text x="145" y="138" textAnchor="middle" fontSize="11.5" fill="var(--mk-ink-muted)">
            chez moi · chez Lucas
          </text>
          <text x="145" y="156" textAnchor="middle" fontSize="11.5" fill="var(--mk-ink-muted)">
            chez le boulanger / dentiste
          </text>
          <text x="145" y="182" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--mk-accent)">
            Homes, pronouns &amp; tradespeople
          </text>

          {/* Right: à */}
          <rect x="290" y="20" width="250" height="180" rx="16" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" strokeWidth="1.6" />
          {/* Public building icon */}
          <rect x="386" y="54" width="58" height="36" rx="4" fill="var(--mk-card)" stroke="var(--mk-good)" strokeWidth="2" />
          <path d="M 380 54 L 415 38 L 450 54 Z" fill="var(--mk-card)" stroke="var(--mk-good)" strokeWidth="2" strokeLinejoin="round" />
          <rect x="408" y="70" width="14" height="20" fill="var(--mk-good)" />
          <text x="415" y="116" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--mk-ink)">
            à / au / à la + place
          </text>
          <text x="415" y="138" textAnchor="middle" fontSize="11.5" fill="var(--mk-ink-muted)">
            à la boulangerie · au café
          </text>
          <text x="415" y="156" textAnchor="middle" fontSize="11.5" fill="var(--mk-ink-muted)">
            à l’école · à la médiathèque
          </text>
          <text x="415" y="182" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--mk-good)">
            Buildings &amp; institutions
          </text>
        </g>
      );

    case 'pour-vs-par':
      return (
        <g>
          {/* pour: arrow to target */}
          <rect x="20" y="20" width="520" height="82" rx="14" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" />
          <rect x="38" y="42" width="110" height="38" rx="10" fill="var(--mk-card)" stroke="var(--mk-hairline-strong)" />
          <text x="93" y="65" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            Action / Cadeau
          </text>
          <path d="M 156 61 L 310 61" stroke="var(--mk-accent)" strokeWidth="2.6" markerEnd={`url(#${arrowAccentId})`} />
          <rect x="200" y="38" width="76" height="24" rx="12" fill="var(--mk-accent-strong)" />
          <text x="238" y="54" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-accent-ink)">
            pour
          </text>
          <rect x="328" y="34" width="194" height="54" rx="12" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="1.5" />
          <text x="425" y="56" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-ink)">
            pour toi · pour réussir
          </text>
          <text x="425" y="74" textAnchor="middle" fontSize="10.5" fill="var(--mk-ink-muted)">
            Goal · Recipient · Future stay
          </text>

          {/* par: path passing through tunnel */}
          <rect x="20" y="118" width="520" height="82" rx="14" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" />
          <rect x="38" y="140" width="110" height="38" rx="10" fill="var(--mk-card)" stroke="var(--mk-hairline-strong)" />
          <text x="93" y="163" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            Départ / Lettre
          </text>
          <path d="M 156 159 L 336 159" stroke="var(--mk-good)" strokeWidth="2.6" markerEnd={`url(#${arrowGoodId})`} />
          <rect x="202" y="133" width="90" height="52" rx="10" fill="var(--mk-card)" stroke="var(--mk-good)" strokeWidth="1.8" strokeDasharray="4 3" />
          <text x="247" y="155" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--mk-good)">
            par
          </text>
          <text x="247" y="172" textAnchor="middle" fontSize="10" fill="var(--mk-ink-muted)">
            through / via
          </text>
          <rect x="352" y="132" width="170" height="54" rx="12" fill="var(--mk-card)" stroke="var(--mk-good)" strokeWidth="1.5" />
          <text x="437" y="154" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-ink)">
            par le pont · par email
          </text>
          <text x="437" y="172" textAnchor="middle" fontSize="10.5" fill="var(--mk-ink-muted)">
            Route · Means · Agent · Rate
          </text>
        </g>
      );

    case 'countries-cities':
      return (
        <g>
          {/* 4 quadrants */}
          <rect x="20" y="18" width="250" height="86" rx="14" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="1.5" />
          <text x="38" y="44" fontSize="13.5" fontWeight="700" fill="var(--mk-accent)">
            à + city / town
          </text>
          <text x="38" y="66" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            à Paris · à Lyon · à Montréal
          </text>
          <text x="38" y="86" fontSize="10.5" fill="var(--mk-ink-muted)">
            Origin: de Paris, de Lyon
          </text>

          <rect x="290" y="18" width="250" height="86" rx="14" fill="var(--mk-surface)" stroke="var(--mk-good)" strokeWidth="1.5" />
          <text x="308" y="44" fontSize="13.5" fontWeight="700" fill="var(--mk-good)">
            en + fem. or vowel country
          </text>
          <text x="308" y="66" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            en France · en Italie · en Iran
          </text>
          <text x="308" y="86" fontSize="10.5" fill="var(--mk-ink-muted)">
            Origin: de France, d’Italie
          </text>

          <rect x="20" y="118" width="250" height="86" rx="14" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" strokeWidth="1.5" />
          <text x="38" y="144" fontSize="13.5" fontWeight="700" fill="var(--mk-warn)">
            au + masc. consonant country
          </text>
          <text x="38" y="166" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            au Canada · au Portugal · au Mexique
          </text>
          <text x="38" y="186" fontSize="10.5" fill="var(--mk-ink-muted)">
            Origin: du Canada, du Mexique
          </text>

          <rect x="290" y="118" width="250" height="86" rx="14" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" strokeWidth="1.5" />
          <text x="308" y="144" fontSize="13.5" fontWeight="700" fill="var(--mk-accent)">
            aux + plural country
          </text>
          <text x="308" y="166" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            aux États-Unis · aux Pays-Bas
          </text>
          <text x="308" y="186" fontSize="10.5" fill="var(--mk-ink-muted)">
            Origin: des États-Unis
          </text>
        </g>
      );

    case 'transport':
      return (
        <g>
          {/* Enclosed cabin lane */}
          <rect x="20" y="20" width="520" height="84" rx="16" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="1.6" />
          {/* Train / car cabin silhouette */}
          <rect x="40" y="38" width="76" height="46" rx="10" fill="var(--mk-card)" stroke="var(--mk-accent)" strokeWidth="2" />
          <rect x="50" y="46" width="24" height="14" rx="3" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" />
          <rect x="82" y="46" width="24" height="14" rx="3" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" />
          <circle cx="56" cy="84" r="5" fill="var(--mk-ink)" />
          <circle cx="100" cy="84" r="5" fill="var(--mk-ink)" />
          <text x="138" y="54" fontSize="14" fontWeight="700" fill="var(--mk-accent)">
            en + enclosed vehicle (sit inside)
          </text>
          <text x="138" y="77" fontSize="12.5" fontWeight="600" fill="var(--mk-ink)">
            en train · en voiture · en bus · en métro · en avion
          </text>

          {/* Open ride / foot lane */}
          <rect x="20" y="118" width="520" height="84" rx="16" fill="var(--mk-surface)" stroke="var(--mk-good)" strokeWidth="1.6" />
          {/* Bicycle icon */}
          <circle cx="56" cy="170" r="14" fill="none" stroke="var(--mk-good)" strokeWidth="2.2" />
          <circle cx="100" cy="170" r="14" fill="none" stroke="var(--mk-good)" strokeWidth="2.2" />
          <path d="M 56 170 L 76 150 L 96 150 L 100 170 M 76 150 L 70 170 L 56 170" fill="none" stroke="var(--mk-good)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="138" y="152" fontSize="14" fontWeight="700" fill="var(--mk-good)">
            à + open ride or on foot
          </text>
          <text x="138" y="175" fontSize="12.5" fontWeight="600" fill="var(--mk-ink)">
            à pied (singular!) · à vélo · à moto · à cheval · à ski
          </text>
        </g>
      );

    case 'timeline':
      return (
        <g>
          {/* Main time axis */}
          <line x1="28" y1="112" x2="532" y2="112" stroke="var(--mk-hairline-strong)" strokeWidth="2.5" />
          {/* NOW pillar */}
          <line x1="286" y1="22" x2="286" y2="162" stroke="var(--mk-ink)" strokeWidth="2" strokeDasharray="4 3" />
          <rect x="252" y="18" width="68" height="22" rx="11" fill="var(--mk-ink)" />
          <text x="286" y="33" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--mk-card)">
            NOW
          </text>

          {/* il y a point */}
          <circle cx="84" cy="112" r="6" fill="var(--mk-warn)" />
          <text x="84" y="96" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--mk-warn)">
            il y a 10 min
          </text>
          <text x="84" y="130" textAnchor="middle" fontSize="9.5" fill="var(--mk-ink-muted)">
            ago (past)
          </text>

          {/* pendant bracket */}
          <rect x="134" y="54" width="110" height="24" rx="8" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" />
          <text x="189" y="70" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--mk-ink)">
            pendant 2 h
          </text>

          {/* depuis span reaching NOW */}
          <line x1="60" y1="152" x2="286" y2="152" stroke="var(--mk-accent)" strokeWidth="3.5" markerEnd={`url(#${arrowAccentId})`} />
          <rect x="96" y="162" width="150" height="22" rx="11" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" />
          <text x="171" y="177" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--mk-accent)">
            depuis 3 ans (+ présent)
          </text>

          {/* dans point */}
          <circle cx="378" cy="112" r="6" fill="var(--mk-good)" />
          <text x="378" y="96" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--mk-good)">
            dans 5 min
          </text>
          <text x="378" y="130" textAnchor="middle" fontSize="9.5" fill="var(--mk-ink-muted)">
            in X from now
          </text>

          {/* pour span */}
          <rect x="330" y="54" width="194" height="24" rx="8" fill="var(--mk-surface)" stroke="var(--mk-good)" />
          <text x="427" y="70" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--mk-good)">
            pour 1 semaine (future stay)
          </text>

          {/* en duration */}
          <rect x="326" y="162" width="198" height="22" rx="11" fill="var(--mk-card)" stroke="var(--mk-hairline-strong)" />
          <text x="425" y="177" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--mk-ink)">
            en 20 min (time taken to finish)
          </text>
        </g>
      );

    case 'spatial-box':
      return (
        <g>
          {/* Central landmark box */}
          <rect x="210" y="76" width="140" height="72" rx="12" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="2" />
          <text x="280" y="110" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-ink)">
            dans
          </text>
          <text x="280" y="128" textAnchor="middle" fontSize="10" fill="var(--mk-ink-muted)">
            (inside the box)
          </text>

          {/* sur */}
          <rect x="234" y="20" width="92" height="30" rx="10" fill="var(--mk-card)" stroke="var(--mk-good)" strokeWidth="1.5" />
          <text x="280" y="39" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-good)">
            sur (on)
          </text>
          <line x1="280" y1="50" x2="280" y2="76" stroke="var(--mk-good)" strokeWidth="1.5" strokeDasharray="3 3" />

          {/* sous */}
          <rect x="234" y="170" width="92" height="30" rx="10" fill="var(--mk-card)" stroke="var(--mk-warn)" strokeWidth="1.5" />
          <text x="280" y="189" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-warn)">
            sous (under)
          </text>
          <line x1="280" y1="148" x2="280" y2="170" stroke="var(--mk-warn)" strokeWidth="1.5" strokeDasharray="3 3" />

          {/* devant (left) */}
          <rect x="28" y="64" width="144" height="34" rx="10" fill="var(--mk-card)" stroke="var(--mk-hairline-strong)" />
          <text x="100" y="85" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--mk-ink)">
            devant (in front)
          </text>

          {/* à côté de (left bottom) */}
          <rect x="28" y="116" width="144" height="34" rx="10" fill="var(--mk-card)" stroke="var(--mk-accent)" />
          <text x="100" y="137" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--mk-accent)">
            à côté de (next to)
          </text>

          {/* derrière (right top) */}
          <rect x="388" y="64" width="144" height="34" rx="10" fill="var(--mk-card)" stroke="var(--mk-hairline-strong)" />
          <text x="460" y="85" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--mk-ink)">
            derrière (behind)
          </text>

          {/* en face de (right bottom) */}
          <rect x="388" y="116" width="144" height="34" rx="10" fill="var(--mk-card)" stroke="var(--mk-good)" />
          <text x="460" y="137" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--mk-good)">
            en face de (opposite)
          </text>

          {/* entre badge */}
          <text x="100" y="186" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--mk-ink-muted)">
            entre A et B (between)
          </text>
          <text x="460" y="186" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--mk-ink-muted)">
            près de / loin de
          </text>
        </g>
      );

    case 'verb-bridge-a':
      return (
        <g>
          <rect x="22" y="42" width="150" height="136" rx="14" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" />
          <text x="97" y="66" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--mk-accent)">
            VERBE
          </text>
          <text x="97" y="90" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            penser · réussir
          </text>
          <text x="97" y="112" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            jouer · obéir
          </text>
          <text x="97" y="134" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            téléphoner
          </text>
          <text x="97" y="156" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            apprendre
          </text>

          <path d="M 176 110 L 326 68" stroke="var(--mk-accent)" strokeWidth="2.4" markerEnd={`url(#${arrowAccentId})`} />
          <path d="M 176 110 L 326 152" stroke="var(--mk-accent)" strokeWidth="2.4" markerEnd={`url(#${arrowAccentId})`} />
          <rect x="214" y="88" width="70" height="44" rx="22" fill="var(--mk-accent-strong)" />
          <text x="249" y="116" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--mk-accent-ink)">
            à
          </text>

          <rect x="342" y="34" width="196" height="66" rx="12" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" />
          <text x="440" y="59" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--mk-ink)">
            + nom / personne
          </text>
          <text x="440" y="80" textAnchor="middle" fontSize="11" fill="var(--mk-ink-muted)">
            au basket · à ton ami · aux jeux
          </text>

          <rect x="342" y="120" width="196" height="66" rx="12" fill="var(--mk-card)" stroke="var(--mk-good)" strokeWidth="1.5" />
          <text x="440" y="145" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--mk-ink)">
            + infinitif
          </text>
          <text x="440" y="166" textAnchor="middle" fontSize="11" fill="var(--mk-ink-muted)">
            à parler · à réussir · à pleuvoir
          </text>
        </g>
      );

    case 'verb-bridge-de':
      return (
        <g>
          <rect x="22" y="42" width="150" height="136" rx="14" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" />
          <text x="97" y="66" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--mk-good)">
            VERBE
          </text>
          <text x="97" y="90" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            rêver · décider
          </text>
          <text x="97" y="112" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            essayer · oublier
          </text>
          <text x="97" y="134" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            avoir besoin
          </text>
          <text x="97" y="156" textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            parler · finir
          </text>

          <path d="M 176 110 L 326 68" stroke="var(--mk-good)" strokeWidth="2.4" markerEnd={`url(#${arrowGoodId})`} />
          <path d="M 176 110 L 326 152" stroke="var(--mk-good)" strokeWidth="2.4" markerEnd={`url(#${arrowGoodId})`} />
          <rect x="208" y="88" width="82" height="44" rx="22" fill="var(--mk-good)" />
          <text x="249" y="115" textAnchor="middle" fontSize="16" fontWeight="700" fill="#FFFFFF">
            de / d’
          </text>

          <rect x="342" y="34" width="196" height="66" rx="12" fill="var(--mk-card)" stroke="var(--mk-good)" strokeWidth="1.5" />
          <text x="440" y="59" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--mk-ink)">
            + nom / instrument
          </text>
          <text x="440" y="80" textAnchor="middle" fontSize="11" fill="var(--mk-ink-muted)">
            du piano · d’un billet · des livres
          </text>

          <rect x="342" y="120" width="196" height="66" rx="12" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" />
          <text x="440" y="145" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="var(--mk-ink)">
            + infinitif
          </text>
          <text x="440" y="166" textAnchor="middle" fontSize="11" fill="var(--mk-ink-muted)">
            de partir · d’éteindre · de finir
          </text>
        </g>
      );

    case 'meaning-fork':
      return (
        <g>
          <rect x="20" y="72" width="136" height="76" rx="14" fill="var(--mk-card)" stroke="var(--mk-hairline-strong)" strokeWidth="1.8" />
          <text x="88" y="99" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-ink)">
            penser · jouer
          </text>
          <text x="88" y="121" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-ink)">
            manquer · servir
          </text>
          <text x="88" y="139" textAnchor="middle" fontSize="9.5" fill="var(--mk-ink-muted)">
            Same verb, 2 meanings
          </text>

          <path d="M 160 96 C 205 96, 200 58, 248 58" fill="none" stroke="var(--mk-accent)" strokeWidth="2.4" markerEnd={`url(#${arrowAccentId})`} />
          <path d="M 160 124 C 205 124, 200 162, 248 162" fill="none" stroke="var(--mk-good)" strokeWidth="2.4" markerEnd={`url(#${arrowGoodId})`} />

          <rect x="262" y="20" width="278" height="78" rx="14" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" strokeWidth="1.5" />
          <text x="280" y="44" fontSize="13" fontWeight="700" fill="var(--mk-accent)">
            + à (target / sport / purpose)
          </text>
          <text x="280" y="65" fontSize="11" fill="var(--mk-ink)">
            penser à (think of) · jouer à (sport)
          </text>
          <text x="280" y="83" fontSize="11" fill="var(--mk-ink)">
            manquer à (be missed by) · servir à (used for)
          </text>

          <rect x="262" y="122" width="278" height="78" rx="14" fill="var(--mk-surface)" stroke="var(--mk-good)" strokeWidth="1.5" />
          <text x="280" y="146" fontSize="13" fontWeight="700" fill="var(--mk-good)">
            + de (opinion / music / lack / role)
          </text>
          <text x="280" y="167" fontSize="11" fill="var(--mk-ink)">
            penser de (opinion) · jouer de (instrument)
          </text>
          <text x="280" y="185" fontSize="11" fill="var(--mk-ink)">
            manquer de (lack) · servir de (act as)
          </text>
        </g>
      );

    case 'zero-prep':
      return (
        <g>
          <rect x="22" y="42" width="196" height="138" rx="14" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" />
          <text x="120" y="68" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--mk-accent)">
            DIRECT FRENCH VERB
          </text>
          <text x="120" y="92" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--mk-ink)">
            chercher (look for)
          </text>
          <text x="120" y="114" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--mk-ink)">
            attendre (wait for)
          </text>
          <text x="120" y="136" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--mk-ink)">
            écouter (listen to)
          </text>
          <text x="120" y="158" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--mk-ink)">
            regarder · payer
          </text>

          {/* Ghost crossed-out English prepositions */}
          <rect x="242" y="54" width="96" height="30" rx="15" fill="var(--mk-card)" stroke="var(--mk-bad)" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="290" y="73" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--mk-bad)">
            ✕ pour / à
          </text>

          {/* Direct beam */}
          <path d="M 222 124 L 352 124" stroke="var(--mk-good)" strokeWidth="3.2" markerEnd={`url(#${arrowGoodId})`} />
          <text x="290" y="148" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="var(--mk-good)">
            NO preposition!
          </text>

          <rect x="368" y="64" width="170" height="94" rx="14" fill="var(--mk-accent-soft)" stroke="var(--mk-good)" strokeWidth="1.8" />
          <text x="453" y="94" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-ink)">
            Objet direct
          </text>
          <text x="453" y="116" textAnchor="middle" fontSize="11.5" fill="var(--mk-ink-muted)">
            mes clés · le bus
          </text>
          <text x="453" y="136" textAnchor="middle" fontSize="11.5" fill="var(--mk-ink-muted)">
            la radio · l’addition
          </text>
        </g>
      );

    case 'contractions':
      return (
        <g>
          <rect x="20" y="18" width="250" height="66" rx="12" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" />
          <text x="145" y="45" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--mk-ink)">
            à + le = <tspan fill="var(--mk-accent)">au</tspan>
          </text>
          <text x="145" y="66" textAnchor="middle" fontSize="11.5" fill="var(--mk-ink-muted)">
            au cinéma · au parc
          </text>

          <rect x="290" y="18" width="250" height="66" rx="12" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" />
          <text x="415" y="45" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--mk-ink)">
            à + les = <tspan fill="var(--mk-accent)">aux</tspan>
          </text>
          <text x="415" y="66" textAnchor="middle" fontSize="11.5" fill="var(--mk-ink-muted)">
            aux élèves · aux toilettes
          </text>

          <rect x="20" y="96" width="250" height="66" rx="12" fill="var(--mk-surface)" stroke="var(--mk-good)" />
          <text x="145" y="123" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--mk-ink)">
            de + le = <tspan fill="var(--mk-good)">du</tspan>
          </text>
          <text x="145" y="144" textAnchor="middle" fontSize="11.5" fill="var(--mk-ink-muted)">
            du lycée · en face du parc
          </text>

          <rect x="290" y="96" width="250" height="66" rx="12" fill="var(--mk-surface)" stroke="var(--mk-good)" />
          <text x="415" y="123" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--mk-ink)">
            de + les = <tspan fill="var(--mk-good)">des</tspan>
          </text>
          <text x="415" y="144" textAnchor="middle" fontSize="11.5" fill="var(--mk-ink-muted)">
            des livres · près des arbres
          </text>

          <rect x="20" y="174" width="520" height="30" rx="10" fill="var(--mk-card)" stroke="var(--mk-hairline-strong)" />
          <text x="280" y="193" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--mk-ink-muted)">
            Stay separate (no contraction): à la · à l’ · de la · de l’
          </text>
        </g>
      );

    case 'avant-devant':
      return (
        <g>
          {/* TIME band */}
          <rect x="20" y="20" width="520" height="82" rx="14" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" />
          <text x="42" y="43" fontSize="11" fontWeight="700" fill="var(--mk-accent)">
            TIME (When?)
          </text>
          <rect x="42" y="54" width="136" height="34" rx="10" fill="var(--mk-card)" stroke="var(--mk-accent)" />
          <text x="110" y="75" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-ink)">
            avant le dîner
          </text>
          <rect x="220" y="54" width="120" height="34" rx="10" fill="var(--mk-accent-strong)" />
          <text x="280" y="75" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="var(--mk-accent-ink)">
            ÉVÉNEMENT
          </text>
          <rect x="382" y="54" width="136" height="34" rx="10" fill="var(--mk-card)" stroke="var(--mk-accent)" />
          <text x="450" y="75" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-ink)">
            après les cours
          </text>

          {/* SPACE band */}
          <rect x="20" y="118" width="520" height="82" rx="14" fill="var(--mk-surface)" stroke="var(--mk-good)" />
          <text x="42" y="141" fontSize="11" fontWeight="700" fill="var(--mk-good)">
            SPACE (Where?)
          </text>
          <rect x="42" y="152" width="136" height="34" rx="10" fill="var(--mk-card)" stroke="var(--mk-good)" />
          <text x="110" y="173" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-ink)">
            devant la porte
          </text>
          <rect x="220" y="152" width="120" height="34" rx="10" fill="var(--mk-good)" />
          <text x="280" y="173" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
            BÂTIMENT
          </text>
          <rect x="382" y="152" width="136" height="34" rx="10" fill="var(--mk-card)" stroke="var(--mk-good)" />
          <text x="450" y="173" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-ink)">
            derrière l’hôtel
          </text>
        </g>
      );

    case 'calendar-clock':
      return (
        <g>
          {/* Left: Calendar */}
          <rect x="20" y="20" width="290" height="180" rx="16" fill="var(--mk-surface)" stroke="var(--mk-hairline-strong)" />
          <text x="40" y="46" fontSize="12" fontWeight="700" fill="var(--mk-accent)">
            Seasons, Months &amp; Days
          </text>
          <rect x="40" y="58" width="250" height="34" rx="8" fill="var(--mk-card)" stroke="var(--mk-hairline-strong)" />
          <text x="165" y="79" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--mk-ink)">
            en été · en automne · en hiver · en juin
          </text>
          <rect x="40" y="102" width="250" height="34" rx="8" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" />
          <text x="165" y="123" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--mk-accent)">
            au printemps (exception!)
          </text>
          <rect x="40" y="146" width="250" height="34" rx="8" fill="var(--mk-card)" stroke="var(--mk-good)" />
          <text x="165" y="167" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--mk-ink)">
            le lundi (every Mon) · lundi (this Mon)
          </text>

          {/* Right: Clock */}
          <rect x="330" y="20" width="210" height="180" rx="16" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" />
          <circle cx="435" cy="92" r="44" fill="var(--mk-card)" stroke="var(--mk-accent)" strokeWidth="2.2" />
          <line x1="435" y1="92" x2="435" y2="62" stroke="var(--mk-ink)" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="435" y1="92" x2="458" y2="104" stroke="var(--mk-accent)" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="435" cy="92" r="3.5" fill="var(--mk-accent)" />
          <text x="435" y="160" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--mk-ink)">
            à huit heures · à midi
          </text>
          <text x="435" y="179" textAnchor="middle" fontSize="10.5" fill="var(--mk-ink-muted)">
            Clock times always take à
          </text>
        </g>
      );

    case 'adjective-bridge':
      return (
        <g>
          {/* Row 1: c'est + adj + à */}
          <rect x="20" y="18" width="520" height="52" rx="12" fill="var(--mk-accent-soft)" stroke="var(--mk-accent)" />
          <text x="40" y="49" fontSize="12.5" fontWeight="700" fill="var(--mk-ink)">
            C’est / Ce texte est facile
          </text>
          <rect x="256" y="30" width="44" height="28" rx="14" fill="var(--mk-accent-strong)" />
          <text x="278" y="49" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--mk-accent-ink)">
            à
          </text>
          <text x="316" y="49" fontSize="12.5" fontWeight="600" fill="var(--mk-ink)">
            lire (specific subject)
          </text>

          {/* Row 2: il est + adj + de */}
          <rect x="20" y="84" width="520" height="52" rx="12" fill="var(--mk-surface)" stroke="var(--mk-good)" />
          <text x="40" y="115" fontSize="12.5" fontWeight="700" fill="var(--mk-ink)">
            Il est facile / important
          </text>
          <rect x="256" y="96" width="44" height="28" rx="14" fill="var(--mk-good)" />
          <text x="278" y="115" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">
            de
          </text>
          <text x="316" y="115" fontSize="12.5" fontWeight="600" fill="var(--mk-ink)">
            pratiquer (impersonal il)
          </text>

          {/* Row 3: feelings */}
          <rect x="20" y="150" width="520" height="52" rx="12" fill="var(--mk-card)" stroke="var(--mk-hairline-strong)" />
          <text x="40" y="181" fontSize="12" fontWeight="600" fill="var(--mk-ink)">
            content de · fier de · capable de
          </text>
          <text x="342" y="181" fontSize="12" fontWeight="700" fill="var(--mk-accent)">
            vs prêt à · habitué à
          </text>
        </g>
      );
  }
}

/**
 * Accessible, theme-aware inline SVG diagram illustrating the spatial, temporal,
 * or verb-case mental model for each preposition pattern.
 */
export function PrepositionDiagram({ kind, title, caption }: PrepositionDiagramProps) {
  const titleId = useId();
  const descId = useId();
  const arrowAccentId = useId();
  const arrowGoodId = useId();
  const meta = DIAGRAM_METADATA[kind];

  return (
    <figure
      className="rounded-2xl border mk-hairline p-5 md:p-6"
      style={{ background: 'var(--mk-card)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span
          className="text-xs font-semibold uppercase tracking-wide"
          style={{ color: 'var(--mk-accent)' }}
        >
          Visual mental model
        </span>
        <span className="text-xs font-medium px-2.5 py-0.5 rounded-full mk-chip">
          {meta.label}
        </span>
      </div>

      <svg
        viewBox="0 0 560 220"
        className="w-full max-w-[600px] mx-auto block"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
      >
        <title id={titleId}>{`${title} — ${meta.label}`}</title>
        <desc id={descId}>{meta.desc}</desc>

        <defs>
          <marker
            id={arrowAccentId}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--mk-accent)" />
          </marker>
          <marker
            id={arrowGoodId}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--mk-good)" />
          </marker>
        </defs>

        {renderDiagramBody(kind, arrowAccentId, arrowGoodId)}
      </svg>

      <figcaption
        className="mt-4 pt-3 border-t mk-hairline text-sm leading-relaxed"
        style={MUTED}
      >
        {caption}
      </figcaption>
    </figure>
  );
}
