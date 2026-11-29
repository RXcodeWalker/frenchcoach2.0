---
paths:
  - "src/data/seo/**"
  - "src/screens/publicContent/**"
  - "src/screens/IgcseFrenchSpeaking.tsx"
  - "src/config/publicGuideSeo.ts"
  - "src/routing/**"
  - "vercel.json"
---

# Public crawlable /igcse-french-speaking/ pages

Known traps for this area. Moved out of the root `CLAUDE.md`; loaded automatically when Claude works with matching files. Keep entries to invariants and traps — history belongs in `verification-log.md` or the spec in `docs/systems/`.

- **Public SEO pages (`/igcse-french-speaking/topics[/<slug>]`, `/igcse-french-speaking/role-play[/<slug>]`; spec `docs/systems/public-seo-pages.md`) are hand-written data in `src/data/seo/` and must never read the exam bank, a past paper or the Learn bank.** Exam Sim hides sets and role-play cards until the candidate starts (exam-conduct §4), past papers are Cambridge's, and the Learn bank (~2 MB) would land in every visitor's download — the role-play examples read only exam-style Role-play drill cards (`data/rolePlayDrill/`, `guided: false` — since 2026-11-23, same six slugs), so a change to those cards' French lines is a change to a public page, and "more questions" are checked verbatim against the bank by a test. Each leaf page is a `generated` route in `routes.ts` (one concrete path per content item, from `data/seo/paths.ts`) served by one parameterised `<Route>` in **both** `App.tsx` and `PublicRoutes.tsx` (`routes.test.ts` enforces it; without the second, a signed-out visitor gets the sign-in page), each prerendered with its own head via `getPageSeo` and listed in the sitemap automatically. Adding a topic or example is a data change only (append the new path to `data/seo/publishedPaths.ts`); slugs are URLs, so never rename or remove one without a `REDIRECTS` entry (`data/seo/redirects.ts`) mirrored in vercel.json's `redirects` — `redirects.test.ts` enforces both. `/igcse-french-speaking/marking` and `/common-mistakes` are literal hub-style routes (`PUBLIC_CONTENT_HUB_PATHS`) that state only rubric-sourced numbers and never the unsourced 25% weighting or any descriptor text; pages that merely link import `data/seo/pathConstants.ts` / `config/publicGuideSeo.ts`, never `paths.ts` / `publicContentSeo.ts` (those pull in every topic, ~29 KB gzipped). Model answers carry no marks and make no promise about what an examiner will ask.
