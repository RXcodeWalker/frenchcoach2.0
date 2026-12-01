import type { CulturePillar, CulturePillarId } from './types';

export const CULTURE_PILLARS: readonly CulturePillar[] = [
  {
    id: 'food',
    title: 'Food & Gastronomy',
    frTitle: 'Cuisine et gastronomie',
    tagline: 'From morning boulangeries to Sunday tables and open-air street markets.',
    description:
      'Discover how everyday eating works in France: bakery etiquette, meal structure, regional specialities, and why food sits at the heart of social life.',
  },
  {
    id: 'festivals',
    title: 'Festivals & Traditions',
    frTitle: 'Fêtes et traditions',
    tagline: 'National holidays, street music nights, and seasonal calendar customs.',
    description:
      'Explore the celebrations that punctuate the French year—from Bastille Day fireworks and the Fête de la Musique to Galette des Rois and Chandeleur.',
  },
  {
    id: 'music-cinema',
    title: 'Music & Cinema',
    frTitle: 'Musique, cinéma et BD',
    tagline: 'Chanson, Nouvelle Vague films, contemporary pop, and comic-book art.',
    description:
      'See how Francophone artists shaped modern music, world cinema, and bande dessinée—plus the vocabulary to talk about culture you enjoy.',
  },
  {
    id: 'regions',
    title: 'Regions of France',
    frTitle: 'Régions de France',
    tagline: 'Parisian neighbourhoods, Atlantic coasts, Alpine valleys, and sunny Provence.',
    description:
      'Travel beyond Paris to explore local dialects, architecture, landscapes, and regional identities across metropolitan France.',
  },
  {
    id: 'francophone',
    title: 'The Francophone World',
    frTitle: 'Le monde francophone',
    tagline: 'French across five continents—from Montréal and Dakar to Brussels and Fort-de-France.',
    description:
      'Meet the wider French-speaking world: how Québec, West and North Africa, Belgium, Switzerland, and the French Caribbean enrich the language.',
  },
  {
    id: 'school',
    title: 'School Life in France',
    frTitle: 'La vie scolaire en France',
    tagline: 'Collège, lycée, /20 marks, le bac, and teenage routines.',
    description:
      'Understand how French secondary schools work day to day—from timetables and canteen lunches to grading out of twenty and Wednesday afternoons.',
  },
];

const PILLAR_BY_ID = new Map<CulturePillarId, CulturePillar>(
  CULTURE_PILLARS.map((p) => [p.id, p]),
);

export function getCulturePillar(id: CulturePillarId): CulturePillar {
  return PILLAR_BY_ID.get(id)!;
}
