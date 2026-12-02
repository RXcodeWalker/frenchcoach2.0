import { useParams } from 'react-router-dom';
import { AbbreviationDetailView } from './AbbreviationDetailView';

export function AbbreviationRoute() {
  const { term = '', slug = '' } = useParams();
  return <AbbreviationDetailView slug={term || slug} />;
}

export { AbbreviationRoute as LeafRouteScreen };
