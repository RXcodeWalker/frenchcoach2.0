import { useParams } from 'react-router-dom';
import { WordTopicView } from './WordTopicView';

export function WordTopicRoute() {
  const { topic = '' } = useParams();
  return <WordTopicView slug={topic} />;
}
