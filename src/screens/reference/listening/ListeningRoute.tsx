import { useParams } from 'react-router-dom';
import { ListeningTrackView } from './ListeningTrackView';

export function ListeningRoute() {
  const { slug = '' } = useParams();
  return <ListeningTrackView slug={slug} />;
}
