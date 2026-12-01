import { useParams } from 'react-router-dom';
import { CulturePageView } from './CulturePageView';

export function CultureRoute() {
  const { slug = '' } = useParams();
  return <CulturePageView slug={slug} />;
}
