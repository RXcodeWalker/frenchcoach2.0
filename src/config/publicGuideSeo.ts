import type { PageSeo } from './seo';
import {
  ANSWER_UPGRADES_PATH,
  CHEAT_SHEET_PATH,
  EXAMINER_SURVIVAL_PATH,
  IGCSE_PATH,
  MARKING_PATH,
  MISTAKES_PATH,
  PARENTS_TEACHERS_PATH,
  REVISION_PLAN_PATH,
  SENTENCE_FRAMES_PATH,
  SPEAKING_TRAPS_PATH,
  WRITING_CROSSOVER_PATH,
} from '../data/seo/pathConstants';
import { buildBreadcrumbListSchema, buildLearningResourceSchema } from '../utils/structuredData';

// Head data for the two single guide pages under /igcse-french-speaking
// (docs/systems/public-seo-pages.md §1). Kept apart from publicContentSeo.ts,
// which imports every topic and role play: these pages need none of that
// content, and importing it would add ~29 KB (gzipped) to each of them.
// publicContentSeo.ts re-exports both so `getPageSeo` still resolves them.

const GUIDE_CRUMB = { name: 'IGCSE French Speaking Exam', path: IGCSE_PATH };
const HOME_CRUMB = { name: 'Home', path: '/' };

export const MARKING_SEO: PageSeo = {
  title: 'How the IGCSE French Speaking Exam Is Marked (Paper 3, 40 Marks)',
  description:
    'Where the 40 marks in IGCSE French speaking come from: role play, Communication and Quality of Language, with worked role-play marks and what each criterion rewards.',
  canonicalPath: MARKING_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, GUIDE_CRUMB, { name: 'How it is marked', path: MARKING_PATH }]),
    buildLearningResourceSchema({
      name: 'How the IGCSE French speaking exam is marked',
      description:
        'Where the 40 marks in IGCSE French speaking come from, with worked role-play marks and what Communication and Quality of Language reward.',
      path: MARKING_PATH,
      teaches: 'How IGCSE French speaking is marked',
      learningResourceType: 'Guide',
    }),
  ],
};

export const MISTAKES_SEO: PageSeo = {
  title: 'Common Mistakes in IGCSE French Speaking (and How to Fix Them)',
  description:
    'Four slips that cost marks in IGCSE French speaking: agreement, être or avoir, the wrong tense and answers that stop too soon, each with a fix and a model answer.',
  canonicalPath: MISTAKES_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, GUIDE_CRUMB, { name: 'Common mistakes', path: MISTAKES_PATH }]),
    buildLearningResourceSchema({
      name: 'Common mistakes in IGCSE French speaking',
      description:
        'Four common slips in spoken IGCSE French, with the corrected sentence, a fix and a model answer for each.',
      path: MISTAKES_PATH,
      teaches: 'Avoiding common mistakes in spoken French',
      learningResourceType: 'Guide',
    }),
  ],
};

export const ANSWER_UPGRADES_SEO: PageSeo = {
  title: 'IGCSE French Speaking Answer Upgrades (Basic to Developed)',
  description:
    'Side-by-side IGCSE French speaking answers across six syllabus topics, showing how to upgrade short replies with reasons, connectors, and tense variety.',
  canonicalPath: ANSWER_UPGRADES_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, GUIDE_CRUMB, { name: 'Answer upgrades', path: ANSWER_UPGRADES_PATH }]),
    buildLearningResourceSchema({
      name: 'IGCSE French speaking answer upgrades',
      description:
        'Side-by-side comparisons of basic, solid, and developed spoken French answers across six IGCSE syllabus topics.',
      path: ANSWER_UPGRADES_PATH,
      teaches: 'Developing spoken French answers with opinions, reasons, and tense variety',
      learningResourceType: 'Guide',
    }),
  ],
};

export const EXAMINER_SURVIVAL_SEO: PageSeo = {
  title: 'Examiner Survival & Thinking-Time Phrases for IGCSE French',
  description:
    'Natural French thinking-time fillers, polite clarification requests in vous, and a three-step recovery formula when an examiner asks an unexpected question.',
  canonicalPath: EXAMINER_SURVIVAL_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, GUIDE_CRUMB, { name: 'Examiner survival', path: EXAMINER_SURVIVAL_PATH }]),
    buildLearningResourceSchema({
      name: 'Examiner survival and thinking-time phrases',
      description:
        'French filler phrases, polite clarification requests, and recovery strategies for unexpected speaking exam questions.',
      path: EXAMINER_SURVIVAL_PATH,
      teaches: 'Handling unexpected questions in spoken French',
      learningResourceType: 'Guide',
    }),
  ],
};

export const CHEAT_SHEET_SEO: PageSeo = {
  title: 'IGCSE French Speaking Cheat Sheet: 10-Minute Prep & 3 Tenses',
  description:
    'Exam-day French speaking reference: minute-by-minute 10-minute role-play prep checklist, question-word decoder, 14 essential verbs across tenses, and time markers.',
  canonicalPath: CHEAT_SHEET_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, GUIDE_CRUMB, { name: '10-minute prep & 3-tense cheat sheet', path: CHEAT_SHEET_PATH }]),
    buildLearningResourceSchema({
      name: 'IGCSE French speaking cheat sheet',
      description:
        'One-page French speaking reference covering 10-minute role-play prep, question words, essential verbs across tenses, and time markers.',
      path: CHEAT_SHEET_PATH,
      teaches: 'Role-play preparation and core French verb tenses',
      learningResourceType: 'Reference',
    }),
  ],
};

export const WRITING_CROSSOVER_SEO: PageSeo = {
  title: 'IGCSE French Speaking to Paper 4 Writing Crossover Guide',
  description:
    'Turn IGCSE French speaking prep into Paper 4 writing marks: spoken-to-written paragraph upgrades, email and article frames, and examiner command words.',
  canonicalPath: WRITING_CROSSOVER_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, GUIDE_CRUMB, { name: 'Speaking to Paper 4 writing', path: WRITING_CROSSOVER_PATH }]),
    buildLearningResourceSchema({
      name: 'IGCSE French speaking to writing crossover guide',
      description:
        'How spoken French topic preparation transfers to IGCSE Paper 4 writing tasks, with worked upgrades and format templates.',
      path: WRITING_CROSSOVER_PATH,
      teaches: 'Transferring spoken French structures to written tasks',
      learningResourceType: 'Guide',
    }),
  ],
};

export const SENTENCE_FRAMES_SEO: PageSeo = {
  title: 'French Speaking Sentence Frames & Opinion Bank (IGCSE)',
  description:
    'Reusable French sentence frames by communicative function: nuanced opinions, reasons, past-vs-present comparisons, future plans, narration, and role-play fixes.',
  canonicalPath: SENTENCE_FRAMES_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, GUIDE_CRUMB, { name: 'Sentence frames', path: SENTENCE_FRAMES_PATH }]),
    buildLearningResourceSchema({
      name: 'French speaking sentence frames and opinion bank',
      description:
        'Communicative French sentence frames with English glosses and full spoken examples for opinions, tenses, and role plays.',
      path: SENTENCE_FRAMES_PATH,
      teaches: 'Communicative French sentence frames and opinions',
      learningResourceType: 'Reference',
    }),
  ],
};

export const SPEAKING_TRAPS_SEO: PageSeo = {
  title: 'French Speaking Traps: 16 English-to-French Confusions Fixed',
  description:
    'Sixteen spoken French traps where literal English fails—visiter vs rendre visite, depuis vs pendant, connaître vs savoir—with wrong and right examples.',
  canonicalPath: SPEAKING_TRAPS_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, GUIDE_CRUMB, { name: 'Speaking traps', path: SPEAKING_TRAPS_PATH }]),
    buildLearningResourceSchema({
      name: 'French speaking traps and English-to-French confusions',
      description:
        'Sixteen common English-to-French speaking traps with wrong and right examples and memory rules.',
      path: SPEAKING_TRAPS_PATH,
      teaches: 'Avoiding literal English-to-French translation traps in speech',
      learningResourceType: 'Guide',
    }),
  ],
};

export const REVISION_PLAN_SEO: PageSeo = {
  title: 'IGCSE French Speaking Revision Plan (4 & 8 Weeks) + Media Guide',
  description:
    'Structured 4-week and 8-week IGCSE French speaking revision schedules with daily tasks, plus a curated A2–B1 podcast, video, song, and film guide.',
  canonicalPath: REVISION_PLAN_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, GUIDE_CRUMB, { name: 'Revision plan', path: REVISION_PLAN_PATH }]),
    buildLearningResourceSchema({
      name: 'IGCSE French speaking revision plan and media guide',
      description:
        'Four-week and eight-week French speaking revision timetables paired with curated A2–B1 French listening and cultural media.',
      path: REVISION_PLAN_PATH,
      teaches: 'Structured IGCSE French speaking revision',
      learningResourceType: 'Study plan',
    }),
  ],
};

export const PARENTS_TEACHERS_SEO: PageSeo = {
  title: 'IGCSE French Speaking Guide for Parents & Teachers',
  description:
    'Practical support for parents (even without speaking French) and teachers: 10-minute home drills, Paper 3 mock-exam timing, and peer-assessment checklists.',
  canonicalPath: PARENTS_TEACHERS_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME_CRUMB, GUIDE_CRUMB, { name: 'For parents & teachers', path: PARENTS_TEACHERS_PATH }]),
    buildLearningResourceSchema({
      name: 'IGCSE French speaking guide for parents and teachers',
      description:
        'Home practice drills for parents and Paper 3 mock-exam logistics and peer checklists for French teachers.',
      path: PARENTS_TEACHERS_PATH,
      teaches: 'Supporting IGCSE French speaking practice at home and in class',
      learningResourceType: 'Guide',
    }),
  ],
};
