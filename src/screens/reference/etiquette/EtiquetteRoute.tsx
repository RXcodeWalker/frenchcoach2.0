import { useParams } from 'react-router-dom';
import { EtiquettePageView } from './EtiquettePageView';

export function EtiquetteRoute() {
  const { slug = '' } = useParams();
  return <EtiquettePageView slug={slug} />;
}

export { EtiquetteRoute as LeafRouteScreen };
