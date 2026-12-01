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
  ToolsHub,
  ToolNumbers,
  ToolLiaison,
  ToolGender,
  ToolDates,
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
      <Route path="/tools" element={<ToolsHub />} />
      <Route path="/tools/numbers" element={<ToolNumbers />} />
      <Route path="/tools/liaison" element={<ToolLiaison />} />
      <Route path="/tools/gender" element={<ToolGender />} />
      <Route path="/tools/dates" element={<ToolDates />} />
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
