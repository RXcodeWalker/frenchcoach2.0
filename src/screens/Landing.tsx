import { MarketingLayout } from '../components/layout/MarketingLayout';
import { useScrollToHash } from '../components/marketing/useScrollToHash';
import { Hero } from './landing/Hero';
import { HowItWorks } from './landing/HowItWorks';
import { Benefits } from './landing/Benefits';
import { ExamPrep } from './landing/ExamPrep';
import { Founder } from './landing/Founder';
import { Faq } from './landing/Faq';
import { FinalCta } from './landing/FinalCta';

const WELCOME_PREVIEW_SEO = {
  title: 'French Coach — Overview & Study Guides',
  description: 'How French Coach works, Paper 3 exam structure, sample report, FAQ, and study guides.',
  canonicalPath: '/welcome',
  robots: 'noindex, nofollow' as const,
};

export function Landing({ preview = false }: { preview?: boolean }) {
  useScrollToHash();
  return (
    <MarketingLayout
      route={preview ? '/welcome' : '/'}
      landing
      seo={preview ? WELCOME_PREVIEW_SEO : undefined}
    >
      <Hero />
      <HowItWorks />
      <Benefits />
      <ExamPrep />
      <Founder />
      <Faq />
      <FinalCta />
    </MarketingLayout>
  );
}
