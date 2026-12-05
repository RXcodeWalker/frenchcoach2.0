import type { ReactElement } from 'react';
import { renderPath as renderAbbreviationsPath } from './abbreviations';
import { renderPath as renderConjugatePath } from './conjugate';
import { renderPath as renderConnectorsPath } from './connectors';
import { renderPath as renderCulturePath } from './culture';
import { renderPath as renderEtiquettePath } from './etiquette';
import { renderPath as renderFalseFriendsPath } from './falseFriends';
import { renderPath as renderFrancophonePath } from './francophone';
import { renderPath as renderGrammarPath } from './grammar';
import { renderPath as renderIdiomsPath } from './idioms';
import { renderPath as renderListeningPath } from './listening';
import { renderPath as renderMindMapsPath } from './mindMaps';
import { renderPath as renderPrepositionsPath } from './prepositions';
import { renderPath as renderPronunciationPath } from './pronunciation';
import { renderPath as renderReadingPath } from './reading';
import { renderPath as renderSpellingPath } from './spelling';
import { renderPath as renderToolsPath } from './tools';
import { renderPath as renderWordsPath } from './words';

const RENDERERS: readonly ((path: string) => ReactElement | undefined)[] = [
  renderGrammarPath,
  renderWordsPath,
  renderConjugatePath,
  renderIdiomsPath,
  renderCulturePath,
  renderListeningPath,
  renderReadingPath,
  renderPronunciationPath,
  renderToolsPath,
  renderEtiquettePath,
  renderFrancophonePath,
  renderAbbreviationsPath,
  renderFalseFriendsPath,
  renderPrepositionsPath,
  renderConnectorsPath,
  renderMindMapsPath,
  renderSpellingPath,
];

/**
 * Router-free SSR element resolver for all Reference & Library public paths,
 * used by `scripts/seo/prerender.ts` and screen smoke tests.
 */
export function referenceElement(path: string): ReactElement | undefined {
  for (const renderPath of RENDERERS) {
    const element = renderPath(path);
    if (element) return element;
  }
  return undefined;
}
