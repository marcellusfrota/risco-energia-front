import type { UseQueryResult } from '@tanstack/react-query';
import { NotFoundError } from '../../application/errors.ts';
import {
  useMeta,
  useMunicipalities,
  useMunicipality,
  useShowcase,
  useStateOverview,
} from '../../application/queries/queries.ts';
import type { Meta } from '../../domain/models/meta.ts';
import type { MunicipalitySummary } from '../../domain/models/municipality.ts';
import { type Place, STATE_CODE } from '../../domain/models/place.ts';
import type { StateOverview } from '../../domain/models/state.ts';
import type { SequenceData } from '../screens/sequenceData.ts';
import { combine, type Loaded, optionalShowcase } from './combineQueries.ts';

/** `unknown`: o código não está na lista (ou a API não acha a ficha); volta à busca. */
export type PlaceLoad = Loaded<SequenceData> | { readonly status: 'unknown' };

/**
 * Dados das telas de um lugar. O município só é pedido se estiver na lista, para não gastar um
 * 404 com endereço digitado errado.
 */
export function usePlaceData(code: string): PlaceLoad {
  const isState = code === STATE_CODE;
  const meta = useMeta();
  const state = useStateOverview();
  const list = useMunicipalities();
  const listed = list.data?.some((m) => m.code === code);
  const municipality = useMunicipality(!isState && listed === true ? code : null);
  const showcase = optionalShowcase(useShowcase());

  if (!isState && (listed === false || municipality.error instanceof NotFoundError)) return { status: 'unknown' };
  const place: UseQueryResult<Place> = isState ? state : municipality;
  const loaded = combine<[Meta, StateOverview, MunicipalitySummary[], Place]>(meta, state, list, place);
  if (loaded.status !== 'ready') return loaded;
  if (!showcase) return { status: 'loading' };
  const [metaData, stateData, municipalities, placeData] = loaded.data;
  return {
    status: 'ready',
    data: { meta: metaData, state: stateData, municipalities, place: placeData, showcase },
  };
}
