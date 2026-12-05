/**
 * Every routed screen, each downloaded on first use (code splitting) — the app
 * used to ship as one 4 MB file, so a learner on a weak connection waited for
 * every game, the admin pages and the marketing pages before seeing anything.
 *
 * `App.tsx` and `PublicRoutes.tsx` render these; the `<Route>` table stays in
 * `App.tsx` (the route-parity test reads it). `SCREEN_PATHS` mirrors it for
 * `preloadScreenFor`, which starts the screen in the URL downloading at boot,
 * alongside the sign-in check, instead of after it. A path missing from
 * `SCREEN_PATHS` still works — its screen just starts downloading on render.
 *
 * Offline: the service worker precaches every chunk once the first screen is
 * up (`main.tsx`), so all of this is on the device after one visit.
 */
import { matchPath } from 'react-router-dom';
import { lazyScreen, type LazyScreen } from './lazyScreen';

// ── Signed-in app ──────────────────────────────────────────────────────────
export const Home = lazyScreen(() => import('../screens/Home'), 'Home');
export const JuniorHome = lazyScreen(() => import('../screens/junior/JuniorHome'), 'JuniorHome');
export const IbHub = lazyScreen(() => import('../screens/ibdp/IbHub'), 'IbHub');
export const IbOralSim = lazyScreen(() => import('../screens/ibdp/IbOralSim'), 'IbOralSim');
export const IbWriting = lazyScreen(() => import('../screens/ibdp/IbWriting'), 'IbWriting');
export const IbListening = lazyScreen(() => import('../screens/ibdp/IbListening'), 'IbListening');
export const Part3Drill = lazyScreen(() => import('../screens/ibdp/Part3Drill'), 'Part3Drill');
export const MissionPlayer = lazyScreen(() => import('../screens/junior/MissionPlayer'), 'MissionPlayer');
export const Learn = lazyScreen(() => import('../screens/Learn'), 'Learn');
export const SavedAnswers = lazyScreen(() => import('../screens/learn/SavedAnswers'), 'SavedAnswers');
export const LearnSounds = lazyScreen(() => import('../screens/LearnSounds'), 'LearnSounds');
export const Notebook = lazyScreen(() => import('../screens/Notebook'), 'Notebook');
export const MonthlyCheckScreen = lazyScreen(() => import('../screens/MonthlyCheckScreen'), 'MonthlyCheckScreen');
export const ExamMode = lazyScreen(() => import('../screens/ExamMode'), 'ExamMode');
export const RolePlayDrill = lazyScreen(() => import('../screens/rolePlayDrill/RolePlayDrill'), 'RolePlayDrill');
export const ExamGuide = lazyScreen(() => import('../screens/examGuide/ExamGuide'), 'ExamGuide');
export const ExamHub = lazyScreen(() => import('../screens/examHub/ExamHub'), 'ExamHub');
export const Explore = lazyScreen(() => import('../screens/Explore'), 'Explore');
export const Resources = lazyScreen(() => import('../screens/Resources'), 'Resources');
export const Progress = lazyScreen(() => import('../screens/Progress'), 'Progress');
export const Profile = lazyScreen(() => import('../screens/Profile'), 'Profile');
export const Shop = lazyScreen(() => import('../screens/Shop'), 'Shop');
export const About = lazyScreen(() => import('../screens/About'), 'About');
export const StudyGroups = lazyScreen(() => import('../screens/StudyGroups'), 'StudyGroups');
export const Rankings = lazyScreen(() => import('../screens/Rankings'), 'Rankings');
export const DailyChallenge = lazyScreen(() => import('../screens/DailyChallenge'), 'DailyChallenge');
export const League = lazyScreen(() => import('../screens/League'), 'League');
export const DuelDetail = lazyScreen(() => import('../screens/DuelDetail'), 'DuelDetail');
export const SentenceRebuilder = lazyScreen(() => import('../screens/SentenceRebuilder'), 'SentenceRebuilder');
export const Onboarding = lazyScreen(() => import('../screens/Onboarding'), 'Onboarding');
export const OnboardingReady = lazyScreen(() => import('../screens/OnboardingReady'), 'OnboardingReady');
export const OnboardingPlacement = lazyScreen(() => import('../screens/OnboardingPlacement'), 'OnboardingPlacement');
export const AgeBand = lazyScreen(() => import('../screens/AgeBand'), 'AgeBand');
export const InviteCode = lazyScreen(() => import('../screens/InviteCode'), 'InviteCode');
export const RapidFire = lazyScreen(() => import('../screens/RapidFire'), 'RapidFire');
export const SpeedSpeaking = lazyScreen(() => import('../screens/SpeedSpeaking'), 'SpeedSpeaking');
export const MyPlan = lazyScreen(() => import('../screens/MyPlan'), 'MyPlan');
export const Fluency = lazyScreen(() => import('../screens/Fluency'), 'Fluency');
export const FluencyDrill = lazyScreen(() => import('../screens/FluencyDrill'), 'FluencyDrill');
export const ScenarioArchitect = lazyScreen(() => import('../screens/ScenarioArchitect'), 'ScenarioArchitect');
export const ScenarioArchitectSession = lazyScreen(() => import('../screens/ScenarioArchitectSession'), 'ScenarioArchitectSession');
export const RoleplaySession = lazyScreen(() => import('../screens/RoleplaySession'), 'RoleplaySession');
export const WordDrop = lazyScreen(() => import('../screens/WordDrop'), 'WordDrop');
export const Dictee = lazyScreen(() => import('../screens/Dictee'), 'Dictee');
export const VerbGym = lazyScreen(() => import('../screens/VerbGym'), 'VerbGym');
export const GenderDetective = lazyScreen(() => import('../screens/GenderDetective'), 'GenderDetective');
export const AnswerBuilder = lazyScreen(() => import('../screens/AnswerBuilder'), 'AnswerBuilder');
export const QuestionDetective = lazyScreen(() => import('../screens/QuestionDetective'), 'QuestionDetective');
export const BossBattle = lazyScreen(() => import('../screens/BossBattle'), 'BossBattle');
export const EmojiMaster = lazyScreen(() => import('../screens/EmojiMaster'), 'EmojiMaster');
export const MysteryBox = lazyScreen(() => import('../screens/MysteryBox'), 'MysteryBox');
export const SurvivalMode = lazyScreen(() => import('../screens/SurvivalMode'), 'SurvivalMode');
export const AccentAnalyzer = lazyScreen(() => import('../screens/AccentAnalyzer'), 'AccentAnalyzer');
export const ListeningMode = lazyScreen(() => import('../screens/ListeningMode'), 'ListeningMode');
export const SpeakingArena = lazyScreen(() => import('../screens/SpeakingArena'), 'SpeakingArena');
export const Challenges = lazyScreen(() => import('../screens/Challenges'), 'Challenges');
export const DailyNewsFlash = lazyScreen(() => import('../screens/DailyNewsFlash'), 'DailyNewsFlash');
export const ParentView = lazyScreen(() => import('../screens/ParentView'), 'ParentView');
export const Premium = lazyScreen(() => import('../screens/Premium'), 'Premium');
export const FixDrill = lazyScreen(() => import('../screens/FixDrill'), 'FixDrill');
export const Unsubscribe = lazyScreen(() => import('../screens/Unsubscribe'), 'Unsubscribe');
export const JoinClass = lazyScreen(() => import('../screens/JoinClass'), 'JoinClass');
export const TeachLayout = lazyScreen(() => import('../screens/teach/TeachLayout'), 'TeachLayout');
export const TeachHome = lazyScreen(() => import('../screens/teach/TeachHome'), 'TeachHome');
export const TeachClass = lazyScreen(() => import('../screens/teach/TeachClass'), 'TeachClass');
export const TeachStudent = lazyScreen(() => import('../screens/teach/TeachStudent'), 'TeachStudent');
export const TeachAttempt = lazyScreen(() => import('../screens/teach/TeachAttempt'), 'TeachAttempt');
export const ClasseLivePlay = lazyScreen(() => import('../screens/ClasseLivePlay'), 'ClasseLivePlay');
export const LiveHostLayout = lazyScreen(() => import('../screens/classeLive/LiveHostLayout'), 'LiveHostLayout');
export const LiveBoardLayout = lazyScreen(() => import('../screens/classeLive/LiveHostLayout'), 'LiveBoardLayout');
export const LiveHostHome = lazyScreen(() => import('../screens/classeLive/LiveHostHome'), 'LiveHostHome');
export const LiveDeckEditor = lazyScreen(() => import('../screens/classeLive/LiveDeckEditor'), 'LiveDeckEditor');
export const LiveBoard = lazyScreen(() => import('../screens/classeLive/LiveBoard'), 'LiveBoard');
export const LiveReport = lazyScreen(() => import('../screens/classeLive/LiveReport'), 'LiveReport');
export const NotFound = lazyScreen(() => import('../screens/NotFound'), 'NotFound');

// Dev-only screens: the DEV guard keeps their chunks out of production builds entirely.
export const CoachBeliefDebug = import.meta.env.DEV
  ? lazyScreen(() => import('../screens/CoachBeliefDebug'), 'CoachBeliefDebug')
  : () => null;
export const JuniorPlaytest = import.meta.env.DEV
  ? lazyScreen(() => import('../screens/JuniorPlaytest'), 'JuniorPlaytest')
  : () => null;
export const FeedbackPreview = import.meta.env.DEV
  ? lazyScreen(() => import('../screens/FeedbackPreview'), 'FeedbackPreview')
  : () => null;
export const ExamReportPreview = import.meta.env.DEV
  ? lazyScreen(() => import('../screens/ExamReportPreview'), 'ExamReportPreview')

  : () => null;
export const LiveExaminerLab = import.meta.env.DEV
  ? lazyScreen(() => import('../screens/LiveExaminerLab'), 'LiveExaminerLab')
  : () => null;

// ── Admin (admin accounts only — never preloaded for anyone else) ───────────
export const AdminLayout = lazyScreen(() => import('../layouts/AdminLayout'), 'AdminLayout');
export const AdminDashboard = lazyScreen(() => import('../screens/admin/AdminDashboard'), 'AdminDashboard');
export const InviteCodeList = lazyScreen(() => import('../screens/admin/InviteCodeList'), 'InviteCodeList');
export const QuestionList = lazyScreen(() => import('../screens/admin/questions/QuestionList'), 'QuestionList');
export const QuestionForm = lazyScreen(() => import('../screens/admin/questions/QuestionForm'), 'QuestionForm');
export const ScenarioList = lazyScreen(() => import('../screens/admin/scenarios/ScenarioList'), 'ScenarioList');
export const ScenarioForm = lazyScreen(() => import('../screens/admin/scenarios/ScenarioForm'), 'ScenarioForm');
export const VersionHistory = lazyScreen(() => import('../screens/admin/VersionHistory'), 'VersionHistory');

// ── Public (signed out) and marketing ───────────────────────────────────────
export const Landing = lazyScreen(() => import('../screens/Landing'), 'Landing');
export const Auth = lazyScreen(() => import('../screens/Auth'), 'Auth');
export const AuthCallback = lazyScreen(() => import('../screens/AuthCallback'), 'AuthCallback');
export const ResetPassword = lazyScreen(() => import('../screens/ResetPassword'), 'ResetPassword');
export const GuardianConsent = lazyScreen(() => import('../screens/GuardianConsent'), 'GuardianConsent');
export const IgcseFrenchSpeaking = lazyScreen(() => import('../screens/IgcseFrenchSpeaking'), 'IgcseFrenchSpeaking');
export const FrenchRoleplayPractice = lazyScreen(() => import('../screens/FrenchRoleplayPractice'), 'FrenchRoleplayPractice');
export const Story = lazyScreen(() => import('../screens/Story'), 'Story');
// Public SEO content (docs/systems/public-seo-pages.md): the two hubs and the parameterised topic / role-play pages.
export const TopicsHub = lazyScreen(() => import('../screens/publicContent/TopicsHub'), 'TopicsHub');
export const RolePlayHub = lazyScreen(() => import('../screens/publicContent/RolePlayHub'), 'RolePlayHub');
export const MarkingGuide = lazyScreen(() => import('../screens/publicContent/MarkingGuide'), 'MarkingGuide');
export const CommonMistakes = lazyScreen(() => import('../screens/publicContent/CommonMistakes'), 'CommonMistakes');
export const AnswerUpgrades = lazyScreen(() => import('../screens/publicContent/AnswerUpgrades'), 'AnswerUpgrades');
export const ExaminerSurvival = lazyScreen(() => import('../screens/publicContent/ExaminerSurvival'), 'ExaminerSurvival');
export const CheatSheet = lazyScreen(() => import('../screens/publicContent/CheatSheet'), 'CheatSheet');
export const WritingCrossover = lazyScreen(() => import('../screens/publicContent/WritingCrossover'), 'WritingCrossover');
export const SentenceFrames = lazyScreen(() => import('../screens/publicContent/SentenceFrames'), 'SentenceFrames');
export const SpeakingTraps = lazyScreen(() => import('../screens/publicContent/SpeakingTraps'), 'SpeakingTraps');
export const RevisionPlan = lazyScreen(() => import('../screens/publicContent/RevisionPlan'), 'RevisionPlan');
export const ParentsTeachers = lazyScreen(() => import('../screens/publicContent/ParentsTeachers'), 'ParentsTeachers');
export const TopicRoute = lazyScreen(() => import('../screens/publicContent/routes'), 'TopicRoute');
export const RolePlayRoute = lazyScreen(() => import('../screens/publicContent/routes'), 'RolePlayRoute');
export const PrivacyPolicy = lazyScreen(() => import('../screens/PrivacyPolicy'), 'PrivacyPolicy');
export const TermsOfService = lazyScreen(() => import('../screens/TermsOfService'), 'TermsOfService');

// Reference & Library public SEO pages
export const GrammarHub = lazyScreen(() => import('../screens/reference/grammar'), 'HubScreen');
export const GrammarPointRoute = lazyScreen(() => import('../screens/reference/grammar'), 'LeafRouteScreen');
export const WordsHub = lazyScreen(() => import('../screens/reference/words'), 'HubScreen');
export const WordTopicRoute = lazyScreen(() => import('../screens/reference/words'), 'LeafRouteScreen');
export const ConjugateHub = lazyScreen(() => import('../screens/reference/conjugate'), 'HubScreen');
export const ConjugateRoute = lazyScreen(() => import('../screens/reference/conjugate'), 'LeafRouteScreen');
export const IdiomsHub = lazyScreen(() => import('../screens/reference/idioms'), 'HubScreen');
export const IdiomRoute = lazyScreen(() => import('../screens/reference/idioms'), 'LeafRouteScreen');
export const CultureHub = lazyScreen(() => import('../screens/reference/culture'), 'HubScreen');
export const CultureRoute = lazyScreen(() => import('../screens/reference/culture'), 'LeafRouteScreen');
export const ListeningHub = lazyScreen(() => import('../screens/reference/listening'), 'HubScreen');
export const ListeningRoute = lazyScreen(() => import('../screens/reference/listening'), 'LeafRouteScreen');
export const ReadingHub = lazyScreen(() => import('../screens/reference/reading'), 'HubScreen');
export const ReadingRoute = lazyScreen(() => import('../screens/reference/reading'), 'LeafRouteScreen');
export const PronunciationHub = lazyScreen(() => import('../screens/reference/pronunciation'), 'HubScreen');
export const PronunciationRoute = lazyScreen(() => import('../screens/reference/pronunciation'), 'LeafRouteScreen');
export const ToolsHub = lazyScreen(() => import('../screens/reference/tools'), 'HubScreen');
export const NumberConverterScreen = lazyScreen(() => import('../screens/reference/tools'), 'NumberConverterScreen');
export const LiaisonCheckerScreen = lazyScreen(() => import('../screens/reference/tools'), 'LiaisonCheckerScreen');
export const GenderGuesserScreen = lazyScreen(() => import('../screens/reference/tools'), 'GenderGuesserScreen');
export const DateTimeSpeakerScreen = lazyScreen(() => import('../screens/reference/tools'), 'DateTimeSpeakerScreen');
export const EtiquetteHub = lazyScreen(() => import('../screens/reference/etiquette'), 'HubScreen');
export const EtiquetteRoute = lazyScreen(() => import('../screens/reference/etiquette'), 'LeafRouteScreen');
export const FrancophoneHub = lazyScreen(() => import('../screens/reference/francophone'), 'HubScreen');
export const FrancophoneRoute = lazyScreen(() => import('../screens/reference/francophone'), 'LeafRouteScreen');
export const AbbreviationsHub = lazyScreen(() => import('../screens/reference/abbreviations'), 'HubScreen');
export const AbbreviationsRoute = lazyScreen(() => import('../screens/reference/abbreviations'), 'LeafRouteScreen');
export const FalseFriendsHub = lazyScreen(() => import('../screens/reference/falseFriends'), 'HubScreen');
export const FalseFriendRoute = lazyScreen(() => import('../screens/reference/falseFriends'), 'LeafRouteScreen');
export const PrepositionsHub = lazyScreen(() => import('../screens/reference/prepositions'), 'HubScreen');
export const PrepositionRoute = lazyScreen(() => import('../screens/reference/prepositions'), 'LeafRouteScreen');
export const ConnectorsHub = lazyScreen(() => import('../screens/reference/connectors'), 'HubScreen');
export const ConnectorRoute = lazyScreen(() => import('../screens/reference/connectors'), 'LeafRouteScreen');
export const MindMapsHub = lazyScreen(() => import('../screens/reference/mindMaps'), 'HubScreen');
export const MindMapRoute = lazyScreen(() => import('../screens/reference/mindMaps'), 'LeafRouteScreen');
export const SpellingHub = lazyScreen(() => import('../screens/reference/spelling'), 'HubScreen');
export const SpellingRoute = lazyScreen(() => import('../screens/reference/spelling'), 'LeafRouteScreen');

type AnyScreen = Pick<LazyScreen<never>, 'preload'>;

/**
 * Path → the screens that can render there. Both trees are listed where they
 * differ (`/` is Home signed in, Landing signed out; `/about` likewise) —
 * boot can't know yet which one the sign-in check will pick, and downloading
 * both is cheaper than waiting for it. Junior is `/junior`, never `/`.
 */
export const SCREEN_PATHS: ReadonlyArray<readonly [string, readonly AnyScreen[]]> = [
  ['/', [Home, Landing]],
  ['/junior', [JuniorHome]],
  ['/junior/:themeId', [MissionPlayer]],
  ['/ib', [IbHub]],
  ['/ib/part3', [Part3Drill]],
  ['/ib/oral', [IbOralSim]],
  ['/ib/writing', [IbWriting]],
  ['/ib/listening', [IbListening]],
  ['/learn', [Learn]],
  ['/learn/saved', [SavedAnswers]],
  ['/learn/sounds', [LearnSounds]],
  ['/learn/sounds/check', [MonthlyCheckScreen]],
  ['/notebook', [Notebook]],
  ['/exam', [ExamMode]],
  ['/exam/role-play', [RolePlayDrill]],
  ['/exam/guide', [ExamGuide]],
  ['/exam/hub', [ExamHub]],
  ['/explore', [Explore]],
  ['/resources', [Resources]],
  ['/welcome', [Landing]],
  ['/progress', [Progress]],
  ['/profile', [Profile]],
  ['/shop', [Shop]],
  ['/about', [About]],
  ['/study-groups', [StudyGroups]],
  ['/rankings', [Rankings]],
  ['/daily-challenge', [DailyChallenge]],
  ['/league', [League]],
  ['/duel/:duelId', [DuelDetail]],
  ['/sentence-rebuilder', [SentenceRebuilder]],
  ['/onboarding', [Onboarding]],
  ['/onboarding/ready', [OnboardingReady]],
  ['/onboarding/placement', [OnboardingPlacement]],
  ['/age-band', [AgeBand]],
  ['/invite-code', [InviteCode]],
  ['/rapid-fire', [RapidFire]],
  ['/speed-speaking', [SpeedSpeaking]],
  ['/plan', [MyPlan]],
  ['/fluency', [Fluency]],
  ['/fluency/drill', [FluencyDrill]],
  ['/scenario/:scenarioId', [RoleplaySession]],
  ['/scenario-architect', [ScenarioArchitect]],
  ['/scenario-architect/session', [ScenarioArchitectSession]],
  ['/word-drop', [WordDrop]],
  ['/dictee', [Dictee]],
  ['/verb-gym', [VerbGym]],
  ['/gender-detective', [GenderDetective]],
  ['/answer-builder', [AnswerBuilder]],
  ['/question-detective', [QuestionDetective]],
  ['/boss-battle', [BossBattle]],
  ['/emoji-master', [EmojiMaster]],
  ['/mystery-box', [MysteryBox]],
  ['/survival', [SurvivalMode]],
  ['/accent-analyzer', [AccentAnalyzer]],
  ['/listening-mode', [ListeningMode]],
  ['/speaking-arena', [SpeakingArena]],
  ['/challenges', [Challenges]],
  ['/daily-news', [DailyNewsFlash]],
  ['/igcse-french-speaking', [IgcseFrenchSpeaking]],
  ['/french-roleplay-practice', [FrenchRoleplayPractice]],
  ['/igcse-french-speaking/topics', [TopicsHub]],
  ['/igcse-french-speaking/topics/:slug', [TopicRoute]],
  ['/igcse-french-speaking/role-play', [RolePlayHub]],
  ['/igcse-french-speaking/role-play/:slug', [RolePlayRoute]],
  ['/igcse-french-speaking/marking', [MarkingGuide]],
  ['/igcse-french-speaking/common-mistakes', [CommonMistakes]],
  ['/igcse-french-speaking/answer-upgrades', [AnswerUpgrades]],
  ['/igcse-french-speaking/examiner-survival', [ExaminerSurvival]],
  ['/igcse-french-speaking/cheat-sheet', [CheatSheet]],
  ['/igcse-french-speaking/writing-crossover', [WritingCrossover]],
  ['/igcse-french-speaking/sentence-frames', [SentenceFrames]],
  ['/igcse-french-speaking/speaking-traps', [SpeakingTraps]],
  ['/igcse-french-speaking/revision-plan', [RevisionPlan]],
  ['/igcse-french-speaking/for-parents-and-teachers', [ParentsTeachers]],
  ['/grammar', [GrammarHub]],
  ['/grammar/:point', [GrammarPointRoute]],
  ['/words', [WordsHub]],
  ['/words/:topic', [WordTopicRoute]],
  ['/conjugate', [ConjugateHub]],
  ['/conjugate/:verb', [ConjugateRoute]],
  ['/idioms', [IdiomsHub]],
  ['/idioms/:slug', [IdiomRoute]],
  ['/culture', [CultureHub]],
  ['/culture/:slug', [CultureRoute]],
  ['/listening', [ListeningHub]],
  ['/listening/:slug', [ListeningRoute]],
  ['/reading', [ReadingHub]],
  ['/reading/:slug', [ReadingRoute]],
  ['/pronunciation', [PronunciationHub]],
  ['/pronunciation/:sound', [PronunciationRoute]],
  ['/tools', [ToolsHub]],
  ['/tools/number-converter', [NumberConverterScreen]],
  ['/tools/liaison-checker', [LiaisonCheckerScreen]],
  ['/tools/gender-guesser', [GenderGuesserScreen]],
  ['/tools/date-time-speaker', [DateTimeSpeakerScreen]],
  ['/etiquette', [EtiquetteHub]],
  ['/etiquette/:situation', [EtiquetteRoute]],
  ['/francophone', [FrancophoneHub]],
  ['/francophone/:region', [FrancophoneRoute]],
  ['/abbreviations', [AbbreviationsHub]],
  ['/abbreviations/:term', [AbbreviationsRoute]],
  ['/false-friends', [FalseFriendsHub]],
  ['/false-friends/:pair', [FalseFriendRoute]],
  ['/prepositions', [PrepositionsHub]],
  ['/prepositions/:pattern', [PrepositionRoute]],
  ['/connectors', [ConnectorsHub]],
  ['/connectors/:category', [ConnectorRoute]],
  ['/mind-maps', [MindMapsHub]],
  ['/mind-maps/:topic', [MindMapRoute]],
  ['/spelling', [SpellingHub]],
  ['/spelling/:rule', [SpellingRoute]],
  ['/story', [Story]],
  ['/privacy', [PrivacyPolicy]],
  ['/terms', [TermsOfService]],
  ['/login', [Auth]],
  ['/auth/callback', [AuthCallback]],
  ['/reset-password', [ResetPassword]],
  ['/guardian-consent', [GuardianConsent]],
  ['/parent', [ParentView]],
  ['/premium', [Premium]],
  ['/fix/:skillId', [FixDrill]],
  ['/unsubscribe', [Unsubscribe]],
  ['/join', [JoinClass]],
  ['/join/:code', [JoinClass]],
  ['/teach', [TeachLayout, TeachHome]],
  ['/teach/class/:classId', [TeachLayout, TeachClass]],
  ['/teach/class/:classId/student/:studentId', [TeachLayout, TeachStudent]],
  ['/teach/class/:classId/attempt/:attemptId', [TeachLayout, TeachAttempt]],
  ['/live', [ClasseLivePlay]],
  ['/teach/live', [LiveHostLayout, LiveHostHome]],
  ['/teach/live/deck/:deckId', [LiveHostLayout, LiveDeckEditor]],
  ['/teach/live/game/:gameId', [LiveBoardLayout, LiveBoard]],
  ['/teach/live/report/:gameId', [LiveHostLayout, LiveReport]],
  ['/admin', [AdminLayout, AdminDashboard]],
  ['/admin/questions', [AdminLayout, QuestionList]],
  ['/admin/questions/new', [AdminLayout, QuestionForm]],
  ['/admin/questions/:id/edit', [AdminLayout, QuestionForm]],
  ['/admin/questions/:id/history', [AdminLayout, VersionHistory]],
  ['/admin/scenarios', [AdminLayout, ScenarioList]],
  ['/admin/scenarios/new', [AdminLayout, ScenarioForm]],
  ['/admin/scenarios/:id/edit', [AdminLayout, ScenarioForm]],
  ['/admin/scenarios/:id/history', [AdminLayout, VersionHistory]],
  ['/admin/invite-codes', [AdminLayout, InviteCodeList]],
];

/** The screens for a path (empty for an unknown one). */
export function screensFor(pathname: string): readonly AnyScreen[] {
  for (const [pattern, screens] of SCREEN_PATHS) {
    if (matchPath({ path: pattern, end: true }, pathname)) return screens;
  }
  return [];
}

/** Starts downloading the screen(s) for a path. Resolves when they are here (or failed — render will retry). */
export function preloadScreenFor(pathname: string): Promise<void> {
  return Promise.all(screensFor(pathname).map((s) => s.preload())).then(() => undefined);
}

/**
 * The tabs a learner moves between all the time. Fetched once the first screen
 * is up and the browser is idle, so a tab tap is instant even before the
 * service worker has finished saving everything else.
 */
export const CORE_SCREENS: readonly AnyScreen[] = [Home, Learn, Explore, Progress, Profile, ExamMode];

export function prefetchCoreScreens(): Promise<void> {
  return Promise.all(CORE_SCREENS.map((s) => s.preload())).then(() => undefined);
}
