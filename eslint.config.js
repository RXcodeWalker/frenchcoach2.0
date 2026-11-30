import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'design_handoff_frenchcoach_v2'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
  {
    // Runtime invariant #5 (Explore & Roleplay Overhaul plan): a fabricated
    // numeric score must never be constructed anywhere. Bans an object
    // literal that assigns all four of overall/communication/language/
    // fluency as direct properties, except in the audited scorer-boundary
    // modules that legitimately produce a FeedbackV2['scores'] value
    // (the offline heuristic evaluator, its tier-0/tier-1 placeholder
    // builders, and the network response mapper that reshapes a real
    // provider payload). Test fixtures are exempt — a mock FeedbackV2 in a
    // test is data, not a fabricated verdict shown to a learner.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}', '**/__tests__/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "ObjectExpression:has(> Property[key.name='overall']):has(> Property[key.name='communication']):has(> Property[key.name='language']):has(> Property[key.name='fluency'])",
          message:
            'A FeedbackV2 scores object with all four fields must not be constructed here — route through responseTier.ts, coachService.ts, or apiClient.ts\'s mapBackendFeedback (runtime invariant #5).',
        },
      ],
    },
  },
  {
    files: [
      'src/services/coaching/responseTier.ts',
      'src/services/coaching/coachService.ts',
      'src/services/api/apiClient.ts',
      // Reshapes an already-produced FeedbackV2's real scores (or nulls
      // them) into a sync summary blob — never invents a number.
      'src/services/sync/sessionSync.ts',
    ],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },
  {
    // Pre-existing fabricated/placeholder scores outside this plan's scope
    // (Daily News, Scenario Architect) — not touched by the Explore &
    // Roleplay Overhaul. Left as tracked debt rather than silently widening
    // the boundary-module allowlist above.
    files: [
      'src/screens/DailyNewsFlash.tsx',
      'src/screens/ScenarioArchitectSession.tsx',
    ],
    rules: {
      'no-restricted-syntax': 'off',
    },
  },
  {
    // Hard constraint: examiner-mode practice feedback must stay data-only
    // against the audited Cambridge scorer. It may read rubric descriptor
    // text and the pure helpers in domain/examFeedback/shared/, never the
    // scoring/envelope/guardrails/session machinery and never the rest of
    // domain/examFeedback/ (Batch A's post-marking report generator) — see the
    // module doc comment and docs/decisions/0005-examiner-feedback-emits-no-marks.md
    // and 0009-examiner-feedback-shared-helpers.md.
    files: ['src/services/coaching/examinerFeedback.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '**/domain/igcse/judgement/**',
                '**/domain/igcse/envelope/**',
                '**/domain/igcse/guardrails/**',
                '**/domain/igcse/session/**',
              ],
              message:
                'examinerFeedback.ts may only import rubric descriptor data and domain/examFeedback/shared/ helpers — not the scoring pipeline (docs/decisions/0005-examiner-feedback-emits-no-marks.md, 0009).',
            },
            {
              // `*` (direct children) then re-include `shared`: gitignore-style patterns can't
              // re-include a file whose parent directory was excluded.
              group: ['**/domain/examFeedback/*', '!**/domain/examFeedback/shared'],
              message:
                'examinerFeedback.ts may import only domain/examFeedback/shared/** from the examFeedback domain (docs/decisions/0009-examiner-feedback-shared-helpers.md).',
            },
          ],
        },
      ],
    },
  },
  {
    // Exam pronunciation analysis is feedback only (exam-pronunciation plan
    // §3c, ADR 0009 boundary): the scored pipeline may never import it.
    // scoredPipelineBoundary.test.ts checks the same thing across
    // scripts/scoring and server, plus the scorer's transitive import graph.
    files: ['src/domain/igcse/**/*.ts'],
    ignores: ['**/__tests__/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/examPronunciation/**', '**/exam/pronunciation/**'],
              message:
                'The scored pipeline must not import exam pronunciation analysis — it is feedback only and cannot change a mark (exam-pronunciation plan §3c, ADR 0009).',
            },
          ],
        },
      ],
    },
  },
  {
    // The exam-pronunciation domain is pure, like domain/examFeedback/shared:
    // no app layers, nothing from the scoring/envelope/guardrail machinery,
    // and from the rest of the engine only the ConductLog/transcript types and
    // the filler counter. From examFeedback, only the shared mark/band filter.
    files: ['src/domain/examPronunciation/**/*.ts'],
    ignores: ['**/__tests__/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/services/**', '**/screens/**', '**/features/**', '**/components/**', '**/lib/**', '**/context/**'],
              message: 'domain/examPronunciation/ is pure: no app-layer imports (exam-pronunciation plan §3c).',
            },
            {
              group: [
                '**/igcse/envelope/**',
                '**/igcse/guardrails/**',
                '**/igcse/judgement/**',
                '**/igcse/session/*',
                '!**/igcse/session/types',
                '**/igcse/evidence/*',
                '!**/igcse/evidence/fillers',
              ],
              message:
                'domain/examPronunciation/ may read only the ConductLog/transcript types and the filler counter from the engine — never the scoring machinery (exam-pronunciation plan §3c).',
            },
            {
              group: ['**/domain/examFeedback/*', '!**/domain/examFeedback/shared'],
              message: 'domain/examPronunciation/ may import only domain/examFeedback/shared/** (the mark/band filter).',
            },
          ],
        },
      ],
    },
  },
  {
    // The Pronunciation Lab's domain is pure (docs/plans/pronunciation-lab.md
    // §4): no app layers, nothing from the Cambridge engine or exam feedback,
    // and from exam pronunciation only the trim map and the word normaliser.
    files: ['src/domain/pronunciation/lab/**/*.ts'],
    ignores: ['**/__tests__/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/services/**', '**/screens/**', '**/features/**', '**/components/**', '**/lib/**', '**/context/**'],
              message: 'domain/pronunciation/lab/ is pure: no app-layer imports (pronunciation-lab plan §4).',
            },
            {
              group: ['**/igcse/**', '**/examFeedback/**'],
              message: 'The Pronunciation Lab never touches marking: no Cambridge engine or exam-feedback imports (pronunciation-lab plan §2).',
            },
            {
              group: ['**/examPronunciation/*', '!**/examPronunciation/trim', '!**/examPronunciation/fairness'],
              message: 'domain/pronunciation/lab/ may import only trim (the trim map) and fairness (normalizeWord) from exam pronunciation.',
            },
          ],
        },
      ],
    },
  },
  {
    // The on-device voice DSP and Melody Mirror's domain are pure and never reach marking (ADR 0017;
    // docs/plans/melody-mirror-and-vowel-pilot.md §1.5): no app layers, no Cambridge engine or exam feedback,
    // and from exam pronunciation only the silence trim. Also pinned by voiceVisualsIsolation.test.ts.
    files: ['src/domain/pronunciation/dsp/**/*.ts', 'src/domain/pronunciation/melody/**/*.ts'],
    ignores: ['**/__tests__/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/services/**', '**/screens/**', '**/features/**', '**/components/**', '**/lib/**', '**/context/**'],
              message: 'domain/pronunciation/dsp and melody are pure: no app-layer imports (ADR 0017).',
            },
            {
              group: ['**/igcse/**', '**/examFeedback/**'],
              message: 'Voice visuals never touch marking: no Cambridge engine or exam-feedback imports (ADR 0017).',
            },
            {
              group: ['**/examPronunciation/*', '!**/examPronunciation/trim'],
              message: 'From exam pronunciation, the voice DSP may import only trim (silence spans).',
            },
          ],
        },
      ],
    },
  },
  {
    // The shared helpers are pure: they import only the text normalizer,
    // isQuoteGrounded and the sound-alike tables / the marker's text projection
    // (igcse/stt/homophones, igcse/stt/project/spokenText — stage 7) from the
    // audited engine (and each other), and nothing
    // from the app layers or the rest of the scoring pipeline. The import-graph
    // test in shared/__tests__/sharedBoundary.test.ts checks the exact set.
    files: ['src/domain/examFeedback/shared/**/*.ts'],
    ignores: ['**/__tests__/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '**/services/**',
                '**/screens/**',
                '**/features/**',
                '**/components/**',
                '**/lib/**',
                '**/igcse/envelope/**',
                '**/igcse/guardrails/**',
                '**/igcse/session/**',
                '**/igcse/evidence/**',
                '**/igcse/judgement/scoreSpeaking*',
              ],
              message:
                'domain/examFeedback/shared/ is pure: only igcse/text/normalize, igcse/judgement/schema (isQuoteGrounded) and the igcse/stt sound-alike tables may be imported (docs/decisions/0009-examiner-feedback-shared-helpers.md).',
            },
          ],
        },
      ],
    },
  }
);
