import { useParams } from 'react-router-dom';
import { IdiomPageView } from './IdiomPageView';

export function IdiomRoute() {
  const { slug = '' } = useParams();
  return <IdiomPageView slug={slug} />;
}
