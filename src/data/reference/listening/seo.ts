import type { PageSeo } from '../../../config/seo';
import {
  buildBreadcrumbListSchema,
  buildItemListSchema,
  buildLearningResourceSchema,
} from '../../../utils/structuredData';
import { LISTENING_HUB_PATH, listeningPath } from './paths';
import { LISTENING_TRACKS } from './tracks';
import type { ListeningTrack } from './types';

const HOME_CRUMB = { name: 'Home', path: '/' };
const HUB_CRUMB = { name: 'Listening Library', path: LISTENING_HUB_PATH };

export const LISTENING_HUB_SEO: PageSeo = {
  title: 'French Listening Library — Graded A1–B1 Audio Stories',
  description:
    'Practise French listening with 15 graded A1, A2, and B1 audio dialogues and stories, speed control, toggleable transcripts, and instant comprehension quizzes.',
  canonicalPath: LISTENING_HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, HUB_CRUMB]),
    buildItemListSchema(LISTENING_TRACKS.map((t) => ({ name: t.title, path: listeningPath(t.slug) }))),
  ],
};

export function buildListeningTrackSeo(track: ListeningTrack): PageSeo {
  const path = listeningPath(track.slug);
  const title = `${track.title} (${track.level}) — French Listening`;
  const description = `${track.level} French ${track.format}: ${track.summary} Adjustable speed audio, transcript toggle, and quiz.`;
  return {
    title,
    description,
    canonicalPath: path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([HOME_CRUMB, HUB_CRUMB, { name: track.title, path }]),
      buildLearningResourceSchema({
        name: `${track.title}: ${track.level} French ${track.format}`,
        description,
        path,
        teaches: `French listening comprehension (${track.level} — ${track.topic})`,
        learningResourceType: 'Audio listening exercise',
      }),
    ],
  };
}

let cache: Map<string, PageSeo> | null = null;

function seoMap(): Map<string, PageSeo> {
  if (cache) return cache;
  cache = new Map<string, PageSeo>();
  cache.set(LISTENING_HUB_PATH, LISTENING_HUB_SEO);
  for (const track of LISTENING_TRACKS) {
    cache.set(listeningPath(track.slug), buildListeningTrackSeo(track));
  }
  return cache;
}

export function getSeoForPath(path: string): PageSeo | undefined {
  return seoMap().get(path);
}
