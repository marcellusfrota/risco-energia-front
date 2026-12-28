import type { UseQueryResult } from '@tanstack/react-query';
import { NotFoundError } from '../../application/errors.ts';
import {
  useMeta,
  useMunicipalities,
  useMunicipality,
  useShowcase,
  useStateOverview,
  useStates,
} from '../../application/queries/queries.ts';
import type { Meta } from '../../domain/models/meta.ts';
import type { StateCities } from '../../domain/models/municipality.ts';
import type { Place } from '../../domain/models/place.ts';
import type { StateOverview } from '../../domain/models/state.ts';
import type { CityWithoutSheet } from '../../domain/models/withoutSheet.ts';
import { soleCity } from '../../domain/rules/soleCity.ts';
import { resolvePlace } from '../../domain/rules/states.ts';
import type { SequenceData } from '../screens/sequenceData.ts';
import { combine, type Loaded, optionalShowcase } from './combineQueries.ts';

/** Cidade sem ficha própria: a meta do estado (nome, distribuidoras, aviso) e o motivo. */
export interface WithoutSheetData {
  readonly meta: Meta;
  readonly city: CityWithoutSheet;
}

/**
 * `unknown`: o código não é de um estado com dados nem de uma cidade dele (volta à busca);
 * `withoutSheet`: cidade do estado sem ficha própria.
 */
export type PlaceLoad =
  | Loaded<SequenceData>
  | { readonly status: 'unknown' }
  | { readonly status: 'withoutSheet'; readonly data: WithoutSheetData };

/**
 * Dados das telas de um lugar. O estado sai do endereço (`#m=sp`, ou o prefixo do IBGE do
 * município); a ficha do município só é pedida se ele estiver na lista com ficha (sem 404 à toa).
 * O endereço de um estado com uma cidade só (`#m=df`) mostra a cidade.
 */
export function usePlaceData(code: string): PlaceLoad {
  const states = useStates();
  const target = states.data === undefined ? undefined : resolvePlace(code, states.data.map((s) => s.code));
  const ref = target ? (states.data?.find((s) => s.code === target.state) ?? null) : null;
  const meta = useMeta(ref?.code ?? null);
  const overview = useStateOverview(ref);
  const cities = useMunicipalities(ref?.code ?? null);
  const sole = target?.kind === 'state' && cities.data ? soleCity(cities.data) : null;
  const cityCode = target?.kind === 'municipality' ? code : (sole?.code ?? null);
  const isCity = cityCode !== null;
  const listed = isCity && cities.data ? cities.data.withSheet.some((m) => m.code === cityCode) : undefined;
  const municipality = useMunicipality(listed === true ? cityCode : null);
  const showcase = optionalShowcase(useShowcase());

  if (states.isError) return { status: 'error', retry: () => { void states.refetch(); } };
  if (target === null) return { status: 'unknown' };
  const without = isCity ? cities.data?.withoutSheet.find((c) => c.code === cityCode) : undefined;
  if (without && meta.data) return { status: 'withoutSheet', data: { meta: meta.data, city: without } };
  if ((listed === false && !without) || municipality.error instanceof NotFoundError) return { status: 'unknown' };
  const place: UseQueryResult<Place> = isCity ? municipality : overview;
  const loaded = combine<[Meta, StateOverview, StateCities, Place]>(meta, overview, cities, place);
  if (loaded.status !== 'ready') return loaded;
  if (!showcase) return { status: 'loading' };
  const [metaData, stateData, cityData, placeData] = loaded.data;
  return {
    status: 'ready',
    data: {
      meta: metaData,
      state: stateData,
      municipalities: cityData.withSheet,
      withoutSheet: cityData.withoutSheet,
      place: placeData,
      showcase,
    },
  };
}
