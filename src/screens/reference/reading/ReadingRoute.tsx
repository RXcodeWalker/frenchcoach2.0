import { useParams } from 'react-router-dom';
import { ReadingPassageView } from './ReadingPassageView';

export function ReadingRoute() {
  const { slug = '' } = useParams();
  return <ReadingPassageView slug={slug} />;
}
