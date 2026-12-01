import { useParams } from 'react-router-dom';
import { TopicPageView } from './TopicPageView';
import { RolePlayExampleView } from './RolePlayExampleView';
import { IdiomPageView } from './IdiomPageView';
import { CulturePageView } from './CulturePageView';

// Parameterised public SEO routes. Views take a slug so prerender can render without a router.

export function TopicRoute() {
  const { slug = '' } = useParams();
  return <TopicPageView slug={slug} />;
}

export function RolePlayRoute() {
  const { slug = '' } = useParams();
  return <RolePlayExampleView slug={slug} />;
}

export function IdiomRoute() {
  const { slug = '' } = useParams();
  return <IdiomPageView slug={slug} />;
}

export function CultureRoute() {
  const { slug = '' } = useParams();
  return <CulturePageView slug={slug} />;
}
