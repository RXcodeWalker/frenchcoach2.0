import type { LucideIcon } from 'lucide-react';
import {
  AudioLines, BookOpen, Bot, Fingerprint, Headphones, Building2, CalendarCheck, CalendarDays, Dices, Ear, Flame, Gift,
  Handshake, Map, Medal, Mountain, Newspaper, Palmtree, Puzzle, 
  Gauge, Dumbbell, Blocks, ScanSearch, ShoppingBag, Smile, Sparkles, Swords, Target, Timer, Users, Wrench, Zap,
  Briefcase, CloudRain, Plane, Radio, Shield, ShoppingBasket, Stethoscope, Ticket,
} from 'lucide-react';

/**
 * Display for Explore's tiles (Design System v2): a lucide icon per feature —
 * replacing the emoji and hex colour in `FEATURES`, which stay as data — and
 * one hue per category. The hue is used only inside the icon chip (the
 * `.topic-chip` OKLCH ground/ink pair), never for text, borders or fills.
 */
const ICONS: Record<string, LucideIcon> = {
  ai_chat: Bot,
  listening: Ear,
  dictee: Headphones,
  verb_gym: Dumbbell,
  gender_detective: Fingerprint,
  answer_builder: Blocks,
  speaking: AudioLines,
  daily_news: Newspaper,
  grammar_repair: Wrench,
  accent: Target,
  scenario_arch: Building2,
  fluency_trainer: Gauge,
  sentence_rebuild: Puzzle,
  missions: CalendarDays,
  xp_shop: ShoppingBag,
  challenges: Swords,
  seasonal: Sparkles,
  my_plan: Map,
  resources: BookOpen,
  rapid_fire: Zap,
  boss_battle: Flame,
  emoji_master: Smile,
  mystery_box: Gift,
  survival: Palmtree,
  speed: Timer,
  word_drop: CloudRain,
  question_detective: ScanSearch,
  friends: Handshake,
  groups: Users,
  rankings: Medal,
  daily_challenge: CalendarCheck,
  league: Shield,
  classe_live: Radio,
};

const CATEGORY_HUES: Record<string, number> = {
  'Speak & Listen': 270,
  'Words & Grammar': 22,
  'Insights & Plan': 157,
  'Compete & Rewards': 67,
};

export function featureIcon(id: string): LucideIcon {
  return ICONS[id] ?? Dices;
}

export function categoryHue(category: string): number {
  return CATEGORY_HUES[category] ?? 270;
}

/** A role-play scenario's chip in the Scenarios view, by its category. */
const SCENARIO_VISUALS: Record<string, { Icon: LucideIcon; hue: number }> = {
  Basics: { Icon: ShoppingBasket, hue: 67 },
  Services: { Icon: Building2, hue: 202 },
  Health: { Icon: Stethoscope, hue: 0 },
  Travel: { Icon: Plane, hue: 225 },
  Leisure: { Icon: Ticket, hue: 315 },
  Professional: { Icon: Briefcase, hue: 292 },
  Safety: { Icon: Shield, hue: 135 },
};

export function scenarioVisual(category: string): { Icon: LucideIcon; hue: number } {
  return SCENARIO_VISUALS[category] ?? { Icon: Mountain, hue: 270 };
}
