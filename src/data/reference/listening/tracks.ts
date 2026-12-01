import { LISTENING_TRACKS_A1 } from './tracksA1';
import { LISTENING_TRACKS_A2 } from './tracksA2';
import { LISTENING_TRACKS_B1 } from './tracksB1';
import { listeningPath } from './paths';
import type { CefrLevel, ListeningTrack } from './types';

export const LISTENING_TRACKS: readonly ListeningTrack[] = [
  ...LISTENING_TRACKS_A1,
  ...LISTENING_TRACKS_A2,
  ...LISTENING_TRACKS_B1,
];

export const LEAF_PATHS: readonly string[] = LISTENING_TRACKS.map((t) => listeningPath(t.slug));

const BY_SLUG = new Map<string, ListeningTrack>(LISTENING_TRACKS.map((t) => [t.slug, t]));

export function getListeningTrack(slug: string): ListeningTrack | undefined {
  return BY_SLUG.get(slug);
}

export function getTracksByLevel(level: CefrLevel): readonly ListeningTrack[] {
  return LISTENING_TRACKS.filter((t) => t.level === level);
}
