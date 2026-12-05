import { PUBLIC_CONTENT_HUB_PATHS, PUBLIC_CONTENT_PAGE_PATHS } from '../data/seo/paths';
import { REFERENCE_GENERATED_PATHS, REFERENCE_PUBLIC_PATHS } from '../data/seo/referencePaths';

export type RouteKind = 'public' | 'app' | 'dynamic' | 'unregistered' | 'dev-only' | 'generated';

export interface RouteEntry {
  path: string;
  kind: RouteKind;
  indexable: boolean;
}

// Single source of truth for every path the app can serve. Feeds the
// route-parity test, and (later) the shell generator, sitemap, and robots policy.
//
// kind:'unregistered' — never a <Route> in App.tsx (checked by AppShell before
// Routes renders) but still needs a static shell once prerendering exists, so it
// belongs in this table. '/login' (App.tsx:199-203); '/auth/callback' and
// '/reset-password' are PublicRoutes-only (pre-auth PKCE callback + password
// reset), also never a <Route> in App.tsx's own <Routes>. '/guardian-consent'
// (Phase 1.6 Part C) joins this group for the same reason: it's a
// PublicRoutes-only landing page for a guardian who is never a signed-in app
// user, so it has no App.tsx <Route>.
// kind:'dev-only' — a <Route> guarded by import.meta.env.DEV; tree-shaken out of
// production builds, so it must never get a prod shell.
// kind:'generated' — one concrete path per piece of public SEO content (a topic
// page, a role-play example), all served by one parameterised <Route> in App.tsx
// and PublicRoutes.tsx and each prerendered into its own static page. The paths
// are enumerated from src/data/seo (docs/systems/public-seo-pages.md).
export const ROUTES: RouteEntry[] = [
  { path: '/', kind: 'app', indexable: true },
  // The in-app About (hidden at launch). The public /about is retired: it redirects to /story.
  { path: '/about', kind: 'app', indexable: false },
  { path: '/igcse-french-speaking', kind: 'public', indexable: true },
  { path: '/french-roleplay-practice', kind: 'public', indexable: true },
  ...PUBLIC_CONTENT_HUB_PATHS.map((path): RouteEntry => ({ path, kind: 'public', indexable: true })),
  ...PUBLIC_CONTENT_PAGE_PATHS.map((path): RouteEntry => ({ path, kind: 'generated', indexable: true })),
  ...REFERENCE_PUBLIC_PATHS.map((path): RouteEntry => ({ path, kind: 'public', indexable: true })),
  ...REFERENCE_GENERATED_PATHS.map((path): RouteEntry => ({ path, kind: 'generated', indexable: true })),
  { path: '/story', kind: 'public', indexable: true },
  { path: '/privacy', kind: 'public', indexable: false },
  { path: '/terms', kind: 'public', indexable: false },
  { path: '/unsubscribe', kind: 'public', indexable: false },

  { path: '/login', kind: 'unregistered', indexable: false },
  { path: '/auth/callback', kind: 'unregistered', indexable: false },
  { path: '/reset-password', kind: 'unregistered', indexable: false },
  { path: '/guardian-consent', kind: 'unregistered', indexable: false },
  // The parent view: rendered by AppShell before every gate, never a <Route>.
  { path: '/parent', kind: 'unregistered', indexable: false },
  // Classe Live for a student's phone (`/live?code=…`): like the parent view, rendered by AppShell before every gate.
  { path: '/live', kind: 'unregistered', indexable: false },

  { path: '/age-band', kind: 'app', indexable: false },
  { path: '/invite-code', kind: 'app', indexable: false },

  { path: '/learn', kind: 'app', indexable: false },
  { path: '/learn/saved', kind: 'app', indexable: false },
  { path: '/learn/sounds', kind: 'app', indexable: false },
  { path: '/notebook', kind: 'app', indexable: false },
  { path: '/learn/sounds/check', kind: 'app', indexable: false },
  { path: '/ib', kind: 'app', indexable: false },
  { path: '/ib/part3', kind: 'app', indexable: false },
  { path: '/ib/oral', kind: 'app', indexable: false },
  { path: '/ib/writing', kind: 'app', indexable: false },
  { path: '/ib/listening', kind: 'app', indexable: false },
  { path: '/junior', kind: 'app', indexable: false },
  { path: '/junior/:themeId', kind: 'dynamic', indexable: false },
  { path: '/exam', kind: 'app', indexable: false },
  { path: '/exam/role-play', kind: 'app', indexable: false },
  { path: '/exam/guide', kind: 'app', indexable: false },
  { path: '/exam/hub', kind: 'app', indexable: false },
  { path: '/explore', kind: 'app', indexable: false },
  { path: '/resources', kind: 'app', indexable: false },
  { path: '/welcome', kind: 'app', indexable: false },
  { path: '/progress', kind: 'app', indexable: false },
  { path: '/profile', kind: 'app', indexable: false },
  { path: '/shop', kind: 'app', indexable: false },
  { path: '/premium', kind: 'app', indexable: false },
  { path: '/rankings', kind: 'app', indexable: false },
  { path: '/daily-challenge', kind: 'app', indexable: false },
  { path: '/league', kind: 'app', indexable: false },
  { path: '/onboarding', kind: 'app', indexable: false },
  { path: '/onboarding/ready', kind: 'app', indexable: false },
  { path: '/onboarding/placement', kind: 'app', indexable: false },
  { path: '/accent-analyzer', kind: 'app', indexable: false },
  { path: '/listening-mode', kind: 'app', indexable: false },
  { path: '/study-groups', kind: 'app', indexable: false },
  { path: '/fix/:skillId', kind: 'dynamic', indexable: false },
  { path: '/sentence-rebuilder', kind: 'app', indexable: false },
  { path: '/question-detective', kind: 'app', indexable: false },
  { path: '/rapid-fire', kind: 'app', indexable: false },
  { path: '/speed-speaking', kind: 'app', indexable: false },
  { path: '/plan', kind: 'app', indexable: false },
  { path: '/roadmap', kind: 'app', indexable: false },
  { path: '/fluency-heatmap', kind: 'app', indexable: false },
  { path: '/fluency', kind: 'app', indexable: false },
  { path: '/fluency/drill', kind: 'app', indexable: false },
  { path: '/story-mode', kind: 'app', indexable: false },
  { path: '/scenario/:scenarioId', kind: 'dynamic', indexable: false },
  { path: '/scenario-architect', kind: 'app', indexable: false },
  { path: '/scenario-architect/session', kind: 'app', indexable: false },
  { path: '/word-drop', kind: 'app', indexable: false },
  { path: '/dictee', kind: 'app', indexable: false },
  { path: '/verb-gym', kind: 'app', indexable: false },
  { path: '/gender-detective', kind: 'app', indexable: false },
  { path: '/answer-builder', kind: 'app', indexable: false },
  { path: '/mastery', kind: 'app', indexable: false },
  { path: '/boss-battle', kind: 'app', indexable: false },
  { path: '/emoji-master', kind: 'app', indexable: false },
  { path: '/mystery-box', kind: 'app', indexable: false },
  { path: '/survival', kind: 'app', indexable: false },
  { path: '/pronunciation-lab', kind: 'app', indexable: false },
  { path: '/speaking-arena', kind: 'app', indexable: false },
  { path: '/challenges', kind: 'app', indexable: false },
  { path: '/daily-news', kind: 'app', indexable: false },
  { path: '/join', kind: 'app', indexable: false },
  { path: '/join/:code', kind: 'dynamic', indexable: false },
  { path: '/teach', kind: 'app', indexable: false },
  { path: '/teach/class/:classId', kind: 'dynamic', indexable: false },
  { path: '/teach/class/:classId/student/:studentId', kind: 'dynamic', indexable: false },
  { path: '/teach/class/:classId/attempt/:attemptId', kind: 'dynamic', indexable: false },
  { path: '/teach/live', kind: 'app', indexable: false },
  { path: '/teach/live/deck/:deckId', kind: 'dynamic', indexable: false },
  { path: '/teach/live/game/:gameId', kind: 'dynamic', indexable: false },
  { path: '/teach/live/report/:gameId', kind: 'dynamic', indexable: false },
  { path: '/debug/beliefs', kind: 'dev-only', indexable: false },
  { path: '/debug/junior-playtest', kind: 'dev-only', indexable: false },
  { path: '/debug/feedback', kind: 'dev-only', indexable: false },
  { path: '/debug/exam-report', kind: 'dev-only', indexable: false },
  { path: '/debug/live-examiner', kind: 'dev-only', indexable: false },
  { path: '/admin', kind: 'app', indexable: false },
  { path: '/admin/questions', kind: 'app', indexable: false },
  { path: '/admin/questions/new', kind: 'app', indexable: false },
  { path: '/admin/scenarios', kind: 'app', indexable: false },
  { path: '/admin/scenarios/new', kind: 'app', indexable: false },
  { path: '/admin/invite-codes', kind: 'app', indexable: false },

  { path: '/admin/questions/:id/edit', kind: 'dynamic', indexable: false },
  { path: '/admin/questions/:id/history', kind: 'dynamic', indexable: false },
  { path: '/admin/scenarios/:id/edit', kind: 'dynamic', indexable: false },
  { path: '/admin/scenarios/:id/history', kind: 'dynamic', indexable: false },
  { path: '/duel/:duelId', kind: 'dynamic', indexable: false },
];
