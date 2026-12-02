import { useParams } from 'react-router-dom';
import { FrancophonePageView } from './FrancophonePageView';

export function FrancophoneRoute() {
  const { region = '' } = useParams();
  return <FrancophonePageView slug={region} />;
}

export { FrancophoneRoute as LeafRouteScreen };
