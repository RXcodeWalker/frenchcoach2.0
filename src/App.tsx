import { Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Routes, Route, Outlet, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { route } from './components/motion/variants';
import { ShellChromeProvider } from './components/layout/ShellChromeProvider';
import { NavRailContext } from './components/layout/shellChrome';
import { isIbLearner } from './features/ibdp/profile';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PublicRoutes } from './PublicRoutes';
import { XPAnimations } from './components/XPAnimation';
import { SfxBridge } from './components/SfxBridge';
import { useSfxSilence } from './services/sound/useSfx';
import { GemAnimations } from './components/GemAnimation';
import { SideRail } from './components/Navigation';
import { KeyboardShortcuts } from './components/KeyboardShortcuts';
import { ConnectionBanner } from './components/ConnectionBanner';
import { useSavedAnswerUploader } from './features/learn/savedAnswers/useSavedAnswerUploader';
import { useGuestMode } from './hooks/useGuestMode';
import { IdentityScopeGate } from './components/IdentityScopeGate';
import { OnboardingCheck } from './components/OnboardingCheck';
import { SignInWelcome } from './features/welcome/SignInWelcome';
import { AgeBandCheck } from './components/AgeBandCheck';
import { InviteGateCheck } from './components/InviteGateCheck';
import { AdminRoute } from './components/auth/AdminRoute';
import { LevelUpCelebration, AchievementUnlocked, XPEarnedToast } from './components/CelebrationModals';
import { MigrationOverlay } from './components/MigrationOverlay';
import { ComingSoonGate } from './components/ComingSoonGate';
import { resolveFeatureStatus } from './config/featureFlags';
import { isHiddenPath } from './config/launchScope';
import { TourHost } from './features/tour/TourHost';
import { supabaseConfigured } from './lib/supabase';
import { AnalyticsTracker, AnalyticsPersonSync } from './services/telemetry/AnalyticsTracker';
import { HistoryBackBridge } from './components/HistoryBackBridge';
import {
  SavedAnswers,
  ParentView,
  Premium,
  FixDrill,
  Unsubscribe,
  JoinClass,
  TeachLayout,
  TeachHome,
  TeachClass,
  TeachStudent,
  TeachAttempt,
  ClasseLivePlay,
  LiveHostLayout,
  LiveBoardLayout,
  LiveHostHome,
  LiveDeckEditor,
  LiveBoard,
  LiveReport,
  Home,
  JuniorHome,
  IbHub,
  Part3Drill,
  IbOralSim,
  IbWriting,
  IbListening,
  MissionPlayer,
  Learn,
  LearnSounds,
  Notebook,
  MonthlyCheckScreen,
  ExamMode,
  Explore,
  Resources,
  Progress,
  Profile,
  Shop,
  About,
  StudyGroups,
  Rankings,
  DailyChallenge,
  League,
  DuelDetail,
  SentenceRebuilder,
  Onboarding,
  OnboardingReady,
  OnboardingPlacement,
  AgeBand,
  InviteCode,
  RapidFire,
  SpeedSpeaking,
  MyPlan,
  Fluency,
  FluencyDrill,
  RolePlayDrill,
  ExamGuide,
  ExamHub,
  ScenarioArchitect,
  ScenarioArchitectSession,
  RoleplaySession,
  WordDrop,
  Dictee,
  GenderDetective,
  VerbGym,
  AnswerBuilder,
  QuestionDetective,
  BossBattle,
  EmojiMaster,
  MysteryBox,
  SurvivalMode,
  AccentAnalyzer,
  ListeningMode,
  SpeakingArena,
  Challenges,
  DailyNewsFlash,
  CoachBeliefDebug,
  JuniorPlaytest,
  FeedbackPreview,
  ExamReportPreview,
  LiveExaminerLab,
  NotFound,
  Landing,
  IgcseFrenchSpeaking,
  FrenchRoleplayPractice,
  TopicsHub,
  TopicRoute,
  RolePlayHub,
  RolePlayRoute,
  Story,
  MarkingGuide,
  CommonMistakes,
  AnswerUpgrades,
  ExaminerSurvival,
  CheatSheet,
  WritingCrossover,
  SentenceFrames,
  SpeakingTraps,
  RevisionPlan,
  ParentsTeachers,
  GrammarHub,
  GrammarPointRoute,
  WordsHub,
  WordTopicRoute,
  ConjugateHub,
  ConjugateRoute,
  IdiomsHub,
  IdiomRoute,
  CultureHub,
  CultureRoute,
  ListeningHub,
  ListeningRoute,
  ReadingHub,
  ReadingRoute,
  PronunciationHub,
  PronunciationRoute,
  ToolsHub,
  NumberConverterScreen,
  LiaisonCheckerScreen,
  GenderGuesserScreen,
  DateTimeSpeakerScreen,
  EtiquetteHub,
  EtiquetteRoute,
  FrancophoneHub,
  FrancophoneRoute,
  AbbreviationsHub,
  AbbreviationsRoute,
  FalseFriendsHub,
  FalseFriendRoute,
  PrepositionsHub,
  PrepositionRoute,
  ConnectorsHub,
  ConnectorRoute,
  MindMapsHub,
  MindMapRoute,
  SpellingHub,
  SpellingRoute,
  PrivacyPolicy,
  TermsOfService,
  AdminLayout,
  AdminDashboard,
  InviteCodeList,
  QuestionList,
  QuestionForm,
  ScenarioList,
  ScenarioForm,
  VersionHistory,
} from './routing/screens';
import { RouteChunkBoundary } from './routing/RouteChunkBoundary';
import { RouteLoadingBar } from './routing/RouteLoadingBar';
import { startOfflineCache } from './pwa/registerServiceWorker';

// Route change: a plain fade (Design System v2 'enter' — the cards inside rise).
const pageVariants = route;

function GlobalCelebrations() {
  const { state, dispatch } = useApp();

  return (
    <AnimatePresence>
      {state.newLevelReached && (
        <LevelUpCelebration
          key="level"
          newLevel={state.newLevelReached}
          onDismiss={() => dispatch({ type: 'DISMISS_CELEBRATIONS' })}
        />
      )}
      {!state.newLevelReached && state.lastUnlockedAchievement && (
        <AchievementUnlocked
          key="achievement"
          id={state.lastUnlockedAchievement.id}
          name={state.lastUnlockedAchievement.name}
          description={state.lastUnlockedAchievement.description}
          onDismiss={() => dispatch({ type: 'DISMISS_CELEBRATIONS' })}
        />
      )}
    </AnimatePresence>
  );
}

function XPToast() {
  const { state, dispatch } = useApp();
  useEffect(() => {
    if (!state.showXPModal) return;
    const id = setTimeout(() => dispatch({ type: 'DISMISS_XP_MODAL' }), 2500);
    return () => clearTimeout(id);
  }, [state.showXPModal, dispatch]);
  // A level-up or achievement toast takes the slot; the top bar's XP pill still counts up.
  const busy = !!state.newLevelReached || !!state.lastUnlockedAchievement;
  return (
    <AnimatePresence>
      {state.showXPModal && !busy && (
        <XPEarnedToast amount={state.lastXPGained} onDismiss={() => dispatch({ type: 'DISMISS_XP_MODAL' })} />
      )}
    </AnimatePresence>
  );
}


/** Uploads Learn answers saved offline once there's a connection (offline support). */
function SavedAnswerUploader() {
  useSavedAnswerUploader();
  return null;
}

function MainLayout() {
  const location = useLocation();
  const { state: appState } = useApp();
  // Launch scope: hidden features redirect home instead of rendering.
  if (isHiddenPath(location.pathname)) return <Navigate to="/" replace />;
  return (
    <ShellChromeProvider>
    <div className="min-h-screen bg-bg text-ink overflow-x-clip">
      <SideRail />
      <main className="relative z-10 md:ml-[88px]">
        <ConnectionBanner />
        <RouteChunkBoundary resetKey={location.pathname}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </RouteChunkBoundary>
      </main>
      <XPAnimations />
      <GemAnimations />
      <XPToast />
      <GlobalCelebrations />
      <SignInWelcome />
      <TourHost />
      <KeyboardShortcuts ib={isIbLearner(appState)} />
      <SavedAnswerUploader />
    </div>
    </ShellChromeProvider>
  );
}

function ExamLayout() {
  const { pathname } = useLocation();
  // The exam voice (white paper, dark-green accent) is the only exam presentation, and it ignores the
  // app's light/dark theme (see styles/exam-voice.css). The nav rail shows only
  // on the exam chooser (ExamMode opts in via useShowNavRail).
  const [showNavRail, setShowNavRail] = useState(false);
  const navRail = useMemo(() => ({ setShowNavRail }), []);
  // Exam routes are silent: the examiner voice and the mic run throughout, and a chime must not hint at a mark.
  useSfxSilence();
  return (
    <NavRailContext.Provider value={navRail}>
    <div data-hatch="immersive" className="min-h-screen bg-bg text-ink overflow-hidden exam-voice">
      {showNavRail && <SideRail keyHint={false} />}
      <main className={`relative z-10 ${showNavRail ? 'md:ml-[88px]' : ''}`}>
        <ConnectionBanner exam />
        <RouteChunkBoundary resetKey={pathname}>
          <Outlet />
        </RouteChunkBoundary>
      </main>
      <XPAnimations />
      <GemAnimations />
      <XPToast />
      <GlobalCelebrations />
      {/* Only the rail's keyboard button opens the list here; no key is bound, so a stray key can't leave an attempt. */}
      {showNavRail && <KeyboardShortcuts helpOnly />}
    </div>
    </NavRailContext.Provider>
  );
}

/** The sign-in check's spinner, also shown while a screen's code downloads on a cold start (code splitting). */
function FullPageSpinner() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
    </div>
  );
}

/** Fills the offline cache once the app (not the landing page) is on screen — src/pwa/registerServiceWorker.ts. */
function OfflineCacheStarter() {
  useEffect(() => startOfflineCache(), []);
  return null;
}

/** Catches a screen download failure outside the two layouts (onboarding, marketing, admin, signed-out pages). */
function TopLevelChunkBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <RouteChunkBoundary resetKey={pathname}>{children}</RouteChunkBoundary>;
}

function MigrationGate() {
  const { migrationPhase, dismissMigration } = useApp();
  return <MigrationOverlay migrationPhase={migrationPhase} onSkip={dismissMigration} />;
}

function AppShell() {
  const { user, loading } = useAuth();
  const { isGuest, exitGuestMode } = useGuestMode();
  const location = useLocation();

  // A real account always wins over the guest flag. Only the in-form sign-in
  // (Auth.tsx) used to clear it, so an OAuth / email-link / other-tab sign-in
  // left a signed-in user looking like a guest (Profile showed "Log in / Create
  // account", which then had nowhere to go).
  useEffect(() => {
    if (user && isGuest) exitGuestMode();
  }, [user, isGuest, exitGuestMode]);

  // The parent view is a standalone read-only page opened from a shared link
  // (`/parent#<token>`): no account needed, and it must not be caught by the
  // auth, age-band, invite or onboarding gates below.
  if (location.pathname === '/parent') {
    return <ParentView />;
  }

  // Classe Live on a student's phone (`/live?code=…`, docs/systems/classe-live.md): a player
  // needs no account, so it too comes before every gate.
  if (location.pathname === '/live' && resolveFeatureStatus('classeLive') === 'live') {
    return <ClasseLivePlay />;
  }

  if (loading) return <FullPageSpinner />;

  // '/login' is an intentionally unregistered pathname: it never appears as a
  // <Route> below, it only exists here to force the auth screen back up for a
  // guest who wants to convert to a real account, without clearing guestMode.
  // PublicRoutes renders it (and every other public/unmatched path) via its
  // own <Auth /> route, preserving the same behavior as the old direct return.
  if (supabaseConfigured && !user && (!isGuest || location.pathname === '/login')) {
    return <PublicRoutes />;
  }

  // '/login' is only meaningful for logged-out visitors and guests converting.
  // A signed-in user who lands on it (stale link, back button) goes home
  // rather than hitting the 404 route.
  if (user && location.pathname === '/login') {
    return <Navigate to="/" replace />;
  }

  const identity = user?.id ?? 'guest';

  return (
    <IdentityScopeGate key={identity} identity={identity}>
      <InviteGateCheck>
      <AgeBandCheck>
      <OnboardingCheck>
        <AppProvider identity={identity}>
          <OfflineCacheStarter />
          <MigrationGate />
          <AnalyticsPersonSync />
          <SfxBridge />
          <Routes location={location}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/ib" element={<IbHub />} />
          <Route path="/ib/part3" element={<Part3Drill />} />
          <Route path="/ib/oral" element={<IbOralSim />} />
          <Route path="/ib/writing" element={<IbWriting />} />
          <Route path="/ib/listening" element={<IbListening />} />
          <Route path="/junior" element={<JuniorHome />} />
          <Route path="/junior/:themeId" element={<MissionPlayer />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/learn/saved" element={<SavedAnswers />} />
          <Route path="/learn/sounds" element={
            <ComingSoonGate status={resolveFeatureStatus('pronunciationLab')} featureId="pronunciationLab" name="Pronunciation Lab" description="Listen, say it and hear yourself next to a native speaker." fallbackRoute="/learn" fallbackLabel="Back to Learn">
              <LearnSounds />
            </ComingSoonGate>
          } />
          <Route path="/notebook" element={<Notebook />} />
          <Route path="/learn/sounds/check" element={
            <ComingSoonGate status={resolveFeatureStatus('pronunciationLab')} featureId="pronunciationLab" name="Monthly sound check" description="The same five sentences once a month — the fair way to see your pronunciation change." fallbackRoute="/progress" fallbackLabel="View Progress">
              <MonthlyCheckScreen />
            </ComingSoonGate>
          } />
          <Route path="/explore" element={<Explore />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/premium" element={
            <ComingSoonGate status={resolveFeatureStatus('premium')} featureId="premium" name="Premium" description="More AI-marked answers and mock exams every day." fallbackRoute="/" fallbackLabel="Go Home">
              <Premium />
            </ComingSoonGate>
          } />
          <Route path="/shop" element={
            <ComingSoonGate status={resolveFeatureStatus('shop')} featureId="shop" name="Shop" description="Unlock power-ups and cosmetics with your earned gems." fallbackRoute="/" fallbackLabel="Go Home">
              <Shop />
            </ComingSoonGate>
          } />
          <Route path="/about" element={<About />} />
          <Route path="/accent-analyzer" element={
            <ComingSoonGate status={resolveFeatureStatus('accentAnalyzer')} featureId="accentAnalyzer" name="Accent Analyzer" description="Get detailed pronunciation feedback powered by AI." fallbackRoute="/learn" fallbackLabel="Practice Speaking">
              <AccentAnalyzer />
            </ComingSoonGate>
          } />
          <Route path="/listening-mode" element={
            <ComingSoonGate status={resolveFeatureStatus('listeningMode')} featureId="listeningMode" name="Listening Mode" description="Train your ear with comprehension exercises." fallbackRoute="/learn" fallbackLabel="Practice Speaking">
              <ListeningMode />
            </ComingSoonGate>
          } />
          <Route path="/study-groups" element={
            <ComingSoonGate status={resolveFeatureStatus('studyGroups')} featureId="studyGroups" name="Study Groups" description="Learn together with friends and classmates." fallbackRoute="/progress" fallbackLabel="View Progress">
              <StudyGroups />
            </ComingSoonGate>
          } />
          <Route path="/rankings" element={
            <ComingSoonGate status={resolveFeatureStatus('rankings')} featureId="rankings" name="Rankings" description="Compete with learners around the world." fallbackRoute="/progress" fallbackLabel="View Progress">
              <Rankings />
            </ComingSoonGate>
          } />
          <Route path="/daily-challenge" element={
            <ComingSoonGate status={resolveFeatureStatus('dailyChallenge')} featureId="dailyChallenge" name="Daily Challenge" description="One shared question set a day — same challenge, same day, for everyone." fallbackRoute="/" fallbackLabel="Go Home">
              <DailyChallenge />
            </ComingSoonGate>
          } />
          <Route path="/league" element={
            <ComingSoonGate status={resolveFeatureStatus('league')} featureId="league" name="League Power" description="Weekly XP cohorts — climb the ranks, promote, don't get demoted." fallbackRoute="/rankings" fallbackLabel="View Rankings">
              <League />
            </ComingSoonGate>
          } />
          <Route path="/fix/:skillId" element={<FixDrill />} />
          <Route path="/sentence-rebuilder" element={
            <ComingSoonGate status={resolveFeatureStatus('sentenceRebuilder')} featureId="sentenceRebuilder" name="Sentence Rebuilder" description="Drag-and-drop grammar exercises to reinforce sentence structure." fallbackRoute="/learn" fallbackLabel="Practice Speaking">
              <SentenceRebuilder />
            </ComingSoonGate>
          } />
          <Route path="/rapid-fire" element={
            <ComingSoonGate status={resolveFeatureStatus('rapidFire')} featureId="rapidFire" name="Rapid Fire" description="60-second vocabulary sprint to test your word recall." fallbackRoute="/learn" fallbackLabel="Practice Speaking">
              <RapidFire />
            </ComingSoonGate>
          } />
          <Route path="/speed-speaking" element={
            <ComingSoonGate status={resolveFeatureStatus('speedSpeaking')} featureId="speedSpeaking" name="Speed Speaking" description="Race against the clock with 60-second speaking challenges." fallbackRoute="/learn" fallbackLabel="Practice Speaking">
              <SpeedSpeaking />
            </ComingSoonGate>
          } />
          {/* Friend Challenges screen removed 2026-11-18 (friends live in Rankings); /duel/:id stays so an in-flight duel can finish. */}
          <Route path="/duel/:duelId" element={
            <ComingSoonGate status={resolveFeatureStatus('friendChallenges')} featureId="friendChallenges" name="Friend Duels" description="Challenge a friend to a head-to-head speaking duel." fallbackRoute="/rankings" fallbackLabel="Back to Rankings">
              <DuelDetail />
            </ComingSoonGate>
          } />
          <Route path="/plan" element={
            <ComingSoonGate status={resolveFeatureStatus('myPlan')} featureId="myPlan" name="My Plan" description="Your path from today to the exam, stage by stage." fallbackRoute="/progress" fallbackLabel="View Progress">
              <MyPlan />
            </ComingSoonGate>
          } />
          {/* French Roadmap, Mastery Journey and Fluency Heatmap became My Plan (2026-11-25); old links land there. */}
          <Route path="/roadmap" element={<Navigate to="/plan" replace />} />
          <Route path="/fluency-heatmap" element={<Navigate to="/plan" replace />} />
          <Route path="/mastery" element={<Navigate to="/plan" replace />} />
          <Route path="/fluency" element={
            <ComingSoonGate status={resolveFeatureStatus('fluencyTrainer')} featureId="fluencyTrainer" name="Fluency trainer" description="Your speaking speed and pauses, and a 60-45-30 second drill to smooth them out." fallbackRoute="/progress" fallbackLabel="View Progress">
              <Fluency />
            </ComingSoonGate>
          } />
          <Route path="/fluency/drill" element={
            <ComingSoonGate status={resolveFeatureStatus('fluencyTrainer')} featureId="fluencyTrainer" name="4-3-2 drill" description="Say one answer three times, in 60, 45 and 30 seconds." fallbackRoute="/learn" fallbackLabel="Practice Speaking">
              <FluencyDrill />
            </ComingSoonGate>
          } />
          {/* Story Mode became Exam's Role-play drill (2026-11-03); old links land there. */}
          <Route path="/story-mode" element={<Navigate to="/exam/role-play" replace />} />
          <Route path="/scenario/:scenarioId" element={<RoleplaySession />} />
          <Route path="/scenario-architect" element={<ScenarioArchitect />} />
          <Route path="/scenario-architect/session" element={<ScenarioArchitectSession />} />
          <Route path="/word-drop" element={
            <ComingSoonGate status={resolveFeatureStatus('wordDrop')} featureId="wordDrop" name="Word Drop" description="Catch falling words before they hit the ground." fallbackRoute="/learn" fallbackLabel="Practice Speaking">
              <WordDrop />
            </ComingSoonGate>
          } />
          <Route path="/dictee" element={
            <ComingSoonGate status={resolveFeatureStatus('dictee')} featureId="dictee" name="Dictée" description="Listen to French and type what you hear." fallbackRoute="/explore" fallbackLabel="Back to Explore">
              <Dictee />
            </ComingSoonGate>
          } />
          <Route path="/gender-detective" element={
            <ComingSoonGate status={resolveFeatureStatus('genderDetective')} featureId="genderDetective" name="Gender Detective" description="Learn the noun-ending clues to un or une, and the words that break them." fallbackRoute="/explore" fallbackLabel="Back to Explore">
              <GenderDetective />
            </ComingSoonGate>
          } />
          <Route path="/verb-gym" element={
            <ComingSoonGate status={resolveFeatureStatus('verbGym')} featureId="verbGym" name="Verb Gym" description="Endless conjugation drills: type it, say it, or hear it and pick it." fallbackRoute="/explore" fallbackLabel="Back to Explore">
              <VerbGym />
            </ComingSoonGate>
          } />
          <Route path="/answer-builder" element={
            <ComingSoonGate status={resolveFeatureStatus('answerBuilder')} featureId="answerBuilder" name="Answer Builder" description="Build an answer from parts (opinion, reason, example, a second time frame), then say it." fallbackRoute="/explore" fallbackLabel="Back to Explore">
              <AnswerBuilder />
            </ComingSoonGate>
          } />
          <Route path="/question-detective" element={
            <ComingSoonGate status={resolveFeatureStatus('questionDetective')} featureId="questionDetective" name="Question Detective" description="Learn what each French question word is asking for." fallbackRoute="/explore" fallbackLabel="Back to Explore">
              <QuestionDetective />
            </ComingSoonGate>
          } />
          <Route path="/boss-battle" element={
            <ComingSoonGate status={resolveFeatureStatus('bossBattle')} featureId="bossBattle" name="Boss Battle" description="Take on grammar bosses in high-stakes encounters." fallbackRoute="/learn" fallbackLabel="Practice Speaking">
              <BossBattle />
            </ComingSoonGate>
          } />
          <Route path="/emoji-master" element={
            <ComingSoonGate status={resolveFeatureStatus('emojiMaster')} featureId="emojiMaster" name="Emoji Master" description="Match emojis to French words in rapid-fire rounds." fallbackRoute="/learn" fallbackLabel="Practice Speaking">
              <EmojiMaster />
            </ComingSoonGate>
          } />
          <Route path="/mystery-box" element={<MysteryBox />} />
          <Route path="/survival" element={
            <ComingSoonGate status={resolveFeatureStatus('survivalMode')} featureId="survivalMode" name="Survival Mode" description="Answer questions correctly or lose a life — how far can you go?" fallbackRoute="/learn" fallbackLabel="Practice Speaking">
              <SurvivalMode />
            </ComingSoonGate>
          } />
          {/* PronunciationLab absorbed into AccentAnalyzer (accent-analyzer plan §16) — redirect, don't 404 old links/bookmarks. */}
          <Route path="/pronunciation-lab" element={<Navigate to="/accent-analyzer" replace />} />
          <Route path="/speaking-arena" element={
            <ComingSoonGate status={resolveFeatureStatus('speakingArena')} featureId="speakingArena" name="Speaking Arena" description="Competitive speaking battles against real opponents." fallbackRoute="/learn" fallbackLabel="Practice Speaking">
              <SpeakingArena />
            </ComingSoonGate>
          } />
          <Route path="/challenges" element={
            <ComingSoonGate status={resolveFeatureStatus('challenges')} featureId="challenges" name="Challenges" description="Daily and weekly challenges to keep your streak alive." fallbackRoute="/learn" fallbackLabel="Practice Speaking">
              <Challenges />
            </ComingSoonGate>
          } />
          <Route path="/daily-news" element={<DailyNewsFlash />} />
          {/* Teacher dashboard (docs/systems/teacher-dashboard.md): a learner joins a class. */}
          <Route path="/join" element={
            <ComingSoonGate status={resolveFeatureStatus('teacherDashboard')} featureId="teacherDashboard" name="Classes" description="Join your teacher's class to get speaking homework." fallbackRoute="/profile" fallbackLabel="Back to Profile">
              <JoinClass />
            </ComingSoonGate>
          } />
          <Route path="/join/:code" element={
            <ComingSoonGate status={resolveFeatureStatus('teacherDashboard')} featureId="teacherDashboard" name="Classes" description="Join your teacher's class to get speaking homework." fallbackRoute="/profile" fallbackLabel="Back to Profile">
              <JoinClass />
            </ComingSoonGate>
          } />
          {/* DEV-ONLY: coach belief debug dashboard. Tree-shaken out of prod builds. */}
          {import.meta.env.DEV && (
            <>
              <Route path="/debug/beliefs" element={<CoachBeliefDebug />} />
              <Route path="/debug/junior-playtest" element={<JuniorPlaytest />} />
              <Route path="/debug/feedback" element={<FeedbackPreview />} />
              <Route path="/debug/exam-report" element={<ExamReportPreview />} />
              <Route path="/debug/live-examiner" element={<LiveExaminerLab />} />
            </>
          )}
          {/* Catch-all for signed-in/guest users hitting an unregistered app path.
              Client-side fallback only — vercel.json's rewrite is what makes a hard
              load of an unknown URL reach React at all. */}
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route element={<ExamLayout />}>
          <Route path="/exam" element={<ExamMode />} />
          <Route path="/exam/role-play" element={<RolePlayDrill />} />
          <Route path="/exam/guide" element={<ExamGuide />} />
          <Route path="/exam/hub" element={<ExamHub />} />
        </Route>

        {/* The goal survey is Design System v2 (light, violet), as is the placement check — not inside ExamLayout,
            whose exam-voice palette is for exam mode only. */}
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/onboarding/ready" element={<OnboardingReady />} />
        <Route path="/onboarding/placement" element={<OnboardingPlacement />} />

        {/* Marketing pages, reachable for signed-in/guest users via /resources,
            /welcome, or footer links. Each renders its own MarketingLayout. */}
        <Route path="/welcome" element={<Landing preview />} />
        <Route path="/igcse-french-speaking" element={<IgcseFrenchSpeaking />} />
        <Route path="/french-roleplay-practice" element={<FrenchRoleplayPractice />} />
        <Route path="/igcse-french-speaking/topics" element={<TopicsHub />} />
        <Route path="/igcse-french-speaking/topics/:slug" element={<TopicRoute />} />
        <Route path="/igcse-french-speaking/role-play" element={<RolePlayHub />} />
        <Route path="/igcse-french-speaking/role-play/:slug" element={<RolePlayRoute />} />
        <Route path="/story" element={<Story />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/igcse-french-speaking/marking" element={<MarkingGuide />} />
        <Route path="/igcse-french-speaking/common-mistakes" element={<CommonMistakes />} />
        <Route path="/igcse-french-speaking/answer-upgrades" element={<AnswerUpgrades />} />
        <Route path="/igcse-french-speaking/examiner-survival" element={<ExaminerSurvival />} />
        <Route path="/igcse-french-speaking/cheat-sheet" element={<CheatSheet />} />
        <Route path="/igcse-french-speaking/writing-crossover" element={<WritingCrossover />} />
        <Route path="/igcse-french-speaking/sentence-frames" element={<SentenceFrames />} />
        <Route path="/igcse-french-speaking/speaking-traps" element={<SpeakingTraps />} />
        <Route path="/igcse-french-speaking/revision-plan" element={<RevisionPlan />} />
        <Route path="/igcse-french-speaking/for-parents-and-teachers" element={<ParentsTeachers />} />
        <Route path="/grammar" element={<GrammarHub />} />
        <Route path="/grammar/:point" element={<GrammarPointRoute />} />
        <Route path="/words" element={<WordsHub />} />
        <Route path="/words/:topic" element={<WordTopicRoute />} />
        <Route path="/conjugate" element={<ConjugateHub />} />
        <Route path="/conjugate/:verb" element={<ConjugateRoute />} />
        <Route path="/idioms" element={<IdiomsHub />} />
        <Route path="/idioms/:slug" element={<IdiomRoute />} />
        <Route path="/culture" element={<CultureHub />} />
        <Route path="/culture/:slug" element={<CultureRoute />} />
        <Route path="/listening" element={<ListeningHub />} />
        <Route path="/listening/:slug" element={<ListeningRoute />} />
        <Route path="/reading" element={<ReadingHub />} />
        <Route path="/reading/:slug" element={<ReadingRoute />} />
        <Route path="/pronunciation" element={<PronunciationHub />} />
        <Route path="/pronunciation/:sound" element={<PronunciationRoute />} />
        <Route path="/tools" element={<ToolsHub />} />
        <Route path="/tools/number-converter" element={<NumberConverterScreen />} />
        <Route path="/tools/liaison-checker" element={<LiaisonCheckerScreen />} />
        <Route path="/tools/gender-guesser" element={<GenderGuesserScreen />} />
        <Route path="/tools/date-time-speaker" element={<DateTimeSpeakerScreen />} />
        <Route path="/etiquette" element={<EtiquetteHub />} />
        <Route path="/etiquette/:situation" element={<EtiquetteRoute />} />
        <Route path="/francophone" element={<FrancophoneHub />} />
        <Route path="/francophone/:region" element={<FrancophoneRoute />} />
        <Route path="/abbreviations" element={<AbbreviationsHub />} />
        <Route path="/abbreviations/:term" element={<AbbreviationsRoute />} />
        <Route path="/false-friends" element={<FalseFriendsHub />} />
        <Route path="/false-friends/:pair" element={<FalseFriendRoute />} />
        <Route path="/prepositions" element={<PrepositionsHub />} />
        <Route path="/prepositions/:pattern" element={<PrepositionRoute />} />
        <Route path="/connectors" element={<ConnectorsHub />} />
        <Route path="/connectors/:category" element={<ConnectorRoute />} />
        <Route path="/mind-maps" element={<MindMapsHub />} />
        <Route path="/mind-maps/:topic" element={<MindMapRoute />} />
        <Route path="/spelling" element={<SpellingHub />} />
        <Route path="/spelling/:rule" element={<SpellingRoute />} />
        <Route path="/terms" element={<TermsOfService />} />
        {/* The weekly email's unsubscribe link; also in PublicRoutes (a parent is never signed in). */}
        <Route path="/unsubscribe" element={<Unsubscribe />} />
        <Route path="/age-band" element={<AgeBand />} />
        <Route path="/invite-code" element={<InviteCode />} />

        {/* Teacher dashboard: its own layout, outside the learner shell (no nav, no XP bar, no
            sound) — and outside the learner onboarding survey (OnboardingCheck exempts /teach). */}
        <Route element={
          <ComingSoonGate status={resolveFeatureStatus('teacherDashboard')} featureId="teacherDashboard" name="Teacher dashboard" description="See who is practising, set speaking homework and check AI marks." fallbackRoute="/" fallbackLabel="Go Home">
            <TeachLayout />
          </ComingSoonGate>
        }>
          <Route path="/teach" element={<TeachHome />} />
          <Route path="/teach/class/:classId" element={<TeachClass />} />
          <Route path="/teach/class/:classId/student/:studentId" element={<TeachStudent />} />
          <Route path="/teach/class/:classId/attempt/:attemptId" element={<TeachAttempt />} />
        </Route>

        {/* Classe Live, the host's side (docs/systems/classe-live.md): any signed-in account, no
            teacher invite. Under /teach so the learner onboarding survey never blocks a host; the
            board is full screen with no header. */}
        <Route element={
          <ComingSoonGate status={resolveFeatureStatus('classeLive')} featureId="classeLive" name="Classe Live" description="A live quiz game for the whole class: students join on their phones and answer by tapping or speaking." fallbackRoute="/" fallbackLabel="Go Home">
            <LiveHostLayout />
          </ComingSoonGate>
        }>
          <Route path="/teach/live" element={<LiveHostHome />} />
          <Route path="/teach/live/deck/:deckId" element={<LiveDeckEditor />} />
          <Route path="/teach/live/report/:gameId" element={<LiveReport />} />
        </Route>
        <Route element={
          <ComingSoonGate status={resolveFeatureStatus('classeLive')} featureId="classeLive" name="Classe Live" description="A live quiz game for the whole class." fallbackRoute="/" fallbackLabel="Go Home">
            <LiveBoardLayout />
          </ComingSoonGate>
        }>
          <Route path="/teach/live/game/:gameId" element={<LiveBoard />} />
        </Route>

        {/* Admin content management — gated on JWT app_metadata.role */}
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/questions" element={<QuestionList />} />
            <Route path="/admin/questions/new" element={<QuestionForm />} />
            <Route path="/admin/questions/:id/edit" element={<QuestionForm />} />
            <Route path="/admin/questions/:id/history" element={<VersionHistory kind="questions" />} />
            <Route path="/admin/scenarios" element={<ScenarioList />} />
            <Route path="/admin/scenarios/new" element={<ScenarioForm />} />
            <Route path="/admin/scenarios/:id/edit" element={<ScenarioForm />} />
            <Route path="/admin/scenarios/:id/history" element={<VersionHistory kind="scenarios" />} />
            <Route path="/admin/invite-codes" element={<InviteCodeList />} />
          </Route>
        </Route>
          </Routes>
        </AppProvider>
      </OnboardingCheck>
      </AgeBandCheck>
      </InviteGateCheck>
    </IdentityScopeGate>
  );
}

export default function App() {
  // reducedMotion="user": under the OS setting framer-motion drops transform
  // motion and keeps the fade (Design System v2: enter becomes a fade).
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <AnalyticsTracker />
        <HistoryBackBridge />
        <RouteLoadingBar />
        <TopLevelChunkBoundary>
          {/* The one Suspense boundary for every lazy screen. It is already on screen when the
              learner navigates, and navigation is a transition, so the current screen stays up
              while the next one downloads — this fallback only shows on a cold start. */}
          <Suspense fallback={<FullPageSpinner />}>
            <AppShell />
          </Suspense>
        </TopLevelChunkBoundary>
      </AuthProvider>
    </MotionConfig>
  );
}
