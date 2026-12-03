import { useId } from 'react';
import {
  MIND_MAP_BRANCHES,
  MIND_MAP_BRANCH_BY_ID,
  type MindMapBranchId,
  type MindMapNode,
  type MindMapTopic,
} from '../../../data/reference/mindMaps';
import { TTS } from '../../../services/tts/ttsService';

interface Point {
  x: number;
  y: number;
}

interface PositionedNode {
  node: MindMapNode;
  branchId: MindMapBranchId;
  x: number;
  y: number;
  isLeft: boolean;
  isTop: boolean;
}

const VIEWBOX_W = 960;
const VIEWBOX_H = 640;
const CENTER: Point = { x: 480, y: 320 };

const HUB_BASE: Point = { x: 292, y: 174 };

const LEAF_SLOTS_6: readonly Point[] = [
  { x: 374, y: 40 },
  { x: 186, y: 40 },
  { x: 96, y: 104 },
  { x: 96, y: 164 },
  { x: 96, y: 224 },
  { x: 230, y: 282 },
];

const LEAF_SLOTS_5: readonly Point[] = [
  { x: 374, y: 40 },
  { x: 186, y: 40 },
  { x: 96, y: 118 },
  { x: 96, y: 194 },
  { x: 230, y: 276 },
];

const LEAF_SLOTS_4: readonly Point[] = [
  { x: 374, y: 40 },
  { x: 186, y: 40 },
  { x: 96, y: 152 },
  { x: 224, y: 268 },
];

const QUADRANT_FLAGS: Record<MindMapBranchId, { isLeft: boolean; isTop: boolean }> = {
  nouns: { isLeft: true, isTop: true },
  verbs: { isLeft: false, isTop: true },
  adjectives: { isLeft: true, isTop: false },
  opinions: { isLeft: false, isTop: false },
};

function mirrorPoint(p: Point, isLeft: boolean, isTop: boolean): Point {
  return {
    x: isLeft ? p.x : VIEWBOX_W - p.x,
    y: isTop ? p.y : VIEWBOX_H - p.y,
  };
}

function getLeafSlots(count: number): readonly Point[] {
  if (count <= 4) return LEAF_SLOTS_4;
  if (count === 5) return LEAF_SLOTS_5;
  return LEAF_SLOTS_6;
}

function buildCenterToHubCurve(hub: Point, isLeft: boolean, isTop: boolean): string {
  const sx = CENTER.x + (isLeft ? -68 : 68);
  const sy = CENTER.y + (isTop ? -30 : 30);
  const ex = hub.x + (isLeft ? 34 : -34);
  const ey = hub.y + (isTop ? 19 : -19);
  const c1x = sx + (isLeft ? -36 : 36);
  const c1y = sy + (isTop ? -34 : 34);
  const c2x = ex + (isLeft ? 28 : -28);
  const c2y = ey + (isTop ? 30 : -30);
  return `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${ex} ${ey}`;
}

function buildLeafCurve(hub: Point, leaf: Point, isLeft: boolean, isTop: boolean): string {
  const HUB_HALF_W = 55;
  const HUB_HALF_H = 19;
  const LEAF_HALF_W = 88;
  const LEAF_HALF_H = 22;

  const dy = leaf.y - hub.y;
  const dx = leaf.x - hub.x;

  if ((isTop && dy < -50) || (!isTop && dy > 50)) {
    const sx = hub.x + (dx >= 0 ? 22 : -22);
    const sy = hub.y + (dy < 0 ? -HUB_HALF_H : HUB_HALF_H);
    const ex = leaf.x;
    const ey = leaf.y + (dy < 0 ? LEAF_HALF_H : -LEAF_HALF_H);
    const midY = (sy + ey) / 2;
    return `M ${sx} ${sy} C ${sx} ${midY}, ${ex} ${midY}, ${ex} ${ey}`;
  }

  if ((isTop && dy > 50) || (!isTop && dy < -50)) {
    const sx = hub.x + (isLeft ? -16 : 16);
    const sy = hub.y + (dy > 0 ? HUB_HALF_H : -HUB_HALF_H);
    const ex = leaf.x;
    const ey = leaf.y + (dy > 0 ? -LEAF_HALF_H : LEAF_HALF_H);
    const midY = (sy + ey) / 2;
    return `M ${sx} ${sy} C ${sx} ${midY}, ${ex} ${midY}, ${ex} ${ey}`;
  }

  const sx = hub.x + (isLeft ? -HUB_HALF_W : HUB_HALF_W);
  const sy = hub.y;
  const ex = leaf.x + (isLeft ? LEAF_HALF_W : -LEAF_HALF_W);
  const ey = leaf.y;
  const midX = (sx + ex) / 2;
  return `M ${sx} ${sy} C ${midX} ${sy}, ${midX} ${ey}, ${ex} ${ey}`;
}

function wrapTwoLines(text: string, maxChars: number): [string] | [string, string] {
  if (text.length <= maxChars) return [text];
  const words = text.split(' ');
  let line1 = '';
  let line2 = '';
  for (const word of words) {
    const candidate = line1 ? `${line1} ${word}` : word;
    if (candidate.length <= maxChars && !line2) {
      line1 = candidate;
    } else {
      line2 = line2 ? `${line2} ${word}` : word;
    }
  }
  if (!line1) return [text.slice(0, maxChars)];
  if (!line2) return [line1];
  return [line1, line2.length > maxChars + 2 ? `${line2.slice(0, maxChars)}…` : line2];
}

function speakFrenchSafely(text: string) {
  if (typeof window === 'undefined') return;
  try {
    void Promise.resolve(TTS.speak(text, { rate: 0.9 })).catch(() => {});
  } catch {
    // Ignore browsers or test environments without SpeechSynthesis.
  }
}

export interface MindMapSvgProps {
  topic: MindMapTopic;
  selectedNodeId: string;
  activeBranch: 'all' | MindMapBranchId;
  onSelectNode: (node: MindMapNode, branchId: MindMapBranchId) => void;
  onSelectBranch?: (branchId: 'all' | MindMapBranchId) => void;
}

/**
 * Interactive radial SVG mind map with curved Bézier branches from the central
 * topic to 4 colour-coded category hubs (Noms, Verbes, Adjectifs, Opinions)
 * and their leaf vocabulary nodes. Clicking any node speaks its French phrase
 * via `TTS.speak` and focuses it in the inspector panel.
 */
export function MindMapSvg({
  topic,
  selectedNodeId,
  activeBranch,
  onSelectNode,
  onSelectBranch,
}: MindMapSvgProps) {
  const titleId = useId();
  const descId = useId();

  const centerFrLines = wrapTwoLines(topic.frTitle, 22);
  const centerEnLines = wrapTwoLines(topic.title, 24);

  const branchLayouts = MIND_MAP_BRANCHES.map((branch) => {
    const { isLeft, isTop } = QUADRANT_FLAGS[branch.id];
    const hub = mirrorPoint(HUB_BASE, isLeft, isTop);
    const nodes = topic.branches[branch.id].slice(0, 6);
    const slots = getLeafSlots(nodes.length);
    const items: PositionedNode[] = nodes.map((node, index) => {
      const pt = mirrorPoint(slots[index], isLeft, isTop);
      return {
        node,
        branchId: branch.id,
        x: pt.x,
        y: pt.y,
        isLeft,
        isTop,
      };
    });
    return {
      branch,
      hub,
      isLeft,
      isTop,
      items,
    };
  });

  const handleNodeActivate = (node: MindMapNode, branchId: MindMapBranchId) => {
    speakFrenchSafely(node.fr);
    onSelectNode(node, branchId);
  };

  const handleHubActivate = (branchId: MindMapBranchId) => {
    const branch = MIND_MAP_BRANCH_BY_ID[branchId];
    speakFrenchSafely(branch.frLabel);
    if (onSelectBranch) {
      onSelectBranch(activeBranch === branchId ? 'all' : branchId);
    }
  };

  const handleCenterActivate = () => {
    speakFrenchSafely(topic.frTitle);
    if (onSelectBranch) {
      onSelectBranch('all');
    }
  };

  return (
    <figure className="mk-card rounded-2xl p-4 md:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {MIND_MAP_BRANCHES.map((b) => {
            const isDimmed = activeBranch !== 'all' && activeBranch !== b.id;
            return (
              <span
                key={b.id}
                className="inline-flex items-center gap-1.5 rounded-full border mk-hairline px-2.5 py-1 text-xs font-medium"
                style={{
                  background: isDimmed ? 'var(--mk-surface)' : b.softBg,
                  borderColor: isDimmed ? 'var(--mk-hairline)' : b.accentColor,
                  color: 'var(--mk-ink)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full"
                  style={{ background: b.accentColor }}
                />
                <span>{b.frLabel}</span>
              </span>
            );
          })}
        </div>
        <span className="text-xs" style={{ color: 'var(--mk-ink-faint)' }}>
          Click any node to hear French &amp; inspect examples
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
          className="w-full h-auto block min-w-[680px] md:min-w-0 select-none"
          role="group"
          aria-labelledby={`${titleId} ${descId}`}
        >
          <title id={titleId}>{`French topic mind map: ${topic.title} (${topic.frTitle})`}</title>
          <desc id={descId}>
            {`Radial mind map connecting ${topic.frTitle} to four branches: Noms, Verbes, Adjectifs, and Opinions & Phrases. Select any node to hear French pronunciation.`}
          </desc>

          {/* Subtle radial background ring */}
          <ellipse
            cx={CENTER.x}
            cy={CENTER.y}
            rx={210}
            ry={148}
            fill="none"
            stroke="var(--mk-hairline)"
            strokeWidth={1}
            strokeDasharray="4 6"
          />

          {/* Bezier connectors from center -> hubs -> leaf nodes */}
          {branchLayouts.map(({ branch, hub, isLeft, isTop, items }) => {
            const dimmed = activeBranch !== 'all' && activeBranch !== branch.id;
            return (
              <g key={`${branch.id}-edges`} opacity={dimmed ? 0.3 : 1}>
                <path
                  d={buildCenterToHubCurve(hub, isLeft, isTop)}
                  fill="none"
                  stroke={branch.accentColor}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                {items.map((item) => {
                  const isSelected = item.node.id === selectedNodeId;
                  return (
                    <path
                      key={`${item.node.id}-edge`}
                      d={buildLeafCurve(hub, item, isLeft, isTop)}
                      fill="none"
                      stroke={branch.accentColor}
                      strokeWidth={isSelected ? 2.6 : 1.7}
                      strokeLinecap="round"
                    />
                  );
                })}
              </g>
            );
          })}

          {/* Leaf nodes */}
          {branchLayouts.map(({ branch, items }) => {
            const dimmed = activeBranch !== 'all' && activeBranch !== branch.id;
            return (
              <g key={`${branch.id}-leaves`} opacity={dimmed ? 0.35 : 1}>
                {items.map(({ node, x, y }) => {
                  const isSelected = node.id === selectedNodeId;
                  const enText = node.en.length > 28 ? `${node.en.slice(0, 26)}…` : node.en;
                  const frFontSize = node.fr.length > 21 ? 10 : 11;
                  return (
                    <g
                      key={node.id}
                      transform={`translate(${x}, ${y})`}
                      role="button"
                      tabIndex={0}
                      aria-label={`${node.fr} — ${node.en}. Click to hear French pronunciation`}
                      aria-pressed={isSelected}
                      onClick={() => handleNodeActivate(node, branch.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleNodeActivate(node, branch.id);
                        }
                      }}
                      className="cursor-pointer mk-focus"
                    >
                      {isSelected && (
                        <rect
                          x={-91}
                          y={-25}
                          width={182}
                          height={50}
                          rx={15}
                          fill="none"
                          stroke={branch.accentColor}
                          strokeWidth={1.6}
                          strokeDasharray="3 3"
                        />
                      )}
                      <rect
                        x={-88}
                        y={-22}
                        width={176}
                        height={44}
                        rx={12}
                        fill={isSelected ? branch.softBg : 'var(--mk-card)'}
                        stroke={branch.accentColor}
                        strokeWidth={isSelected ? 2.4 : 1.5}
                      />
                      <circle cx={-76} cy={-5} r={3.2} fill={branch.accentColor} />
                      <text
                        x={-68}
                        y={-2}
                        fontSize={frFontSize}
                        fontWeight={700}
                        fill="var(--mk-ink)"
                      >
                        {node.fr}
                      </text>
                      <text
                        x={-68}
                        y={13}
                        fontSize={9}
                        fontWeight={500}
                        fill="var(--mk-ink-muted)"
                      >
                        {enText}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* 4 Category hubs */}
          {branchLayouts.map(({ branch, hub }) => {
            const isFiltered = activeBranch === branch.id;
            const dimmed = activeBranch !== 'all' && !isFiltered;
            return (
              <g
                key={branch.id}
                transform={`translate(${hub.x}, ${hub.y})`}
                opacity={dimmed ? 0.45 : 1}
                role="button"
                tabIndex={0}
                aria-label={`${branch.frLabel} (${branch.label}) branch — click to filter and hear`}
                aria-pressed={isFiltered}
                onClick={() => handleHubActivate(branch.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleHubActivate(branch.id);
                  }
                }}
                className="cursor-pointer mk-focus"
              >
                <rect
                  x={-55}
                  y={-19}
                  width={110}
                  height={38}
                  rx={19}
                  fill={branch.badgeBg}
                  stroke={isFiltered ? 'var(--mk-ink)' : branch.accentColor}
                  strokeWidth={isFiltered ? 2.2 : 1.5}
                />
                <text
                  x={0}
                  y={-1}
                  textAnchor="middle"
                  fontSize={11.5}
                  fontWeight={700}
                  fill="#FFFFFF"
                >
                  {branch.id === 'opinions' ? 'Opinions' : branch.frLabel}
                </text>
                <text
                  x={0}
                  y={12}
                  textAnchor="middle"
                  fontSize={8.5}
                  fontWeight={600}
                  fill="#E5E7EB"
                >
                  {branch.label}
                </text>
              </g>
            );
          })}

          {/* Central theme node */}
          <g
            transform={`translate(${CENTER.x}, ${CENTER.y})`}
            role="button"
            tabIndex={0}
            aria-label={`${topic.frTitle} (${topic.title}) — click to hear topic name and show all branches`}
            onClick={handleCenterActivate}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCenterActivate();
              }
            }}
            className="cursor-pointer mk-focus"
          >
            <rect
              x={-96}
              y={-44}
              width={192}
              height={88}
              rx={22}
              fill="var(--mk-card)"
              stroke="var(--mk-accent)"
              strokeWidth={2.5}
            />
            <rect
              x={-90}
              y={-38}
              width={180}
              height={76}
              rx={17}
              fill="var(--mk-accent-soft)"
            />
            <text
              x={0}
              y={-21}
              textAnchor="middle"
              fontSize={9}
              fontWeight={700}
              letterSpacing={1.2}
              fill="var(--mk-accent)"
            >
              THÈME · {topic.level}
            </text>
            {centerFrLines.length === 1 ? (
              <text x={0} y={-2} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="var(--mk-ink)">
                {centerFrLines[0]}
              </text>
            ) : (
              <>
                <text x={0} y={-6} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--mk-ink)">
                  {centerFrLines[0]}
                </text>
                <text x={0} y={8} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="var(--mk-ink)">
                  {centerFrLines[1]}
                </text>
              </>
            )}
            <text
              x={0}
              y={centerFrLines.length === 1 ? 18 : 25}
              textAnchor="middle"
              fontSize={9.5}
              fontWeight={500}
              fill="var(--mk-ink-muted)"
            >
              {centerEnLines.join(' ')}
            </text>
          </g>
        </svg>
      </div>
    </figure>
  );
}
