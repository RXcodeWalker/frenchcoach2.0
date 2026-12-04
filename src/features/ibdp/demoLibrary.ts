/** The public-domain demo works as a library. Session-only: the screen offers it, the extractStore never holds it. Kept apart from `extracts.ts` so the demo texts stay out of the startup bundle. */
import { DEMO_EXTRACTS, DEMO_WORKS } from '../../data/ibdp/demoExtracts';
import type { IbdpExtractLibrary } from './extracts';

export const DEMO_LIBRARY: IbdpExtractLibrary = {
  works: DEMO_WORKS.map((w) => ({ id: w.id, title: w.title, author: w.author })),
  extracts: DEMO_EXTRACTS.map((e) => ({ id: e.id, workId: e.workId, label: e.label, text: e.text })),
};
