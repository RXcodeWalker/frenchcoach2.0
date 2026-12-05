import { Routes, Route, Navigate } from 'react-router-dom';
import {
  Auth,
  Landing,
  IgcseFrenchSpeaking,
  FrenchRoleplayPractice,
  TopicsHub,
  TopicRoute,
  RolePlayHub,
  RolePlayRoute,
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
  Story,
  PrivacyPolicy,
  TermsOfService,
  GuardianConsent,
  Unsubscribe,
  AuthCallback,
  ResetPassword,
} from './routing/screens';

// Rendered by AppShell's early return for a logged-out, non-guest visitor
// (App.tsx). AppShell's auth check is itself an early return, so this tree
// and the gated <AppProvider> tree are mutually exclusive per render — never
// both mounted at once. The public paths render through MarketingLayout
// here with no AppProvider/AuthContext dependency, so they stay reachable
// and crawlable pre-auth. Every other path — including unknown ones —
// preserves existing behavior and shows the auth screen, same as today.
export function PublicRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      {/* /about became "Our story" (vercel.json redirects it too); this covers dev and client-side hops. */}
      <Route path="/about" element={<Navigate to="/story" replace />} />
      <Route path="/igcse-french-speaking" element={<IgcseFrenchSpeaking />} />
      <Route path="/french-roleplay-practice" element={<FrenchRoleplayPractice />} />
      <Route path="/igcse-french-speaking/topics" element={<TopicsHub />} />
      <Route path="/igcse-french-speaking/topics/:slug" element={<TopicRoute />} />
      <Route path="/igcse-french-speaking/role-play" element={<RolePlayHub />} />
      <Route path="/igcse-french-speaking/role-play/:slug" element={<RolePlayRoute />} />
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
      <Route path="/story" element={<Story />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/terms" element={<TermsOfService />} />
      <Route path="/guardian-consent" element={<GuardianConsent />} />
      <Route path="/unsubscribe" element={<Unsubscribe />} />
      <Route path="/login" element={<Auth />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="*" element={<Auth />} />
    </Routes>
  );
}
