import { useCitiesOf, useStates } from '../../application/queries/queries.ts';
import type { StateCities } from '../../domain/models/municipality.ts';
import type { StateSummary } from '../../domain/models/states.ts';
import { searchCities, type SearchCity } from '../../domain/rules/citySearch.ts';
import { soleCity } from '../../domain/rules/soleCity.ts';
import { combine, type Loaded } from './combineQueries.ts';

export interface SearchData {
  readonly states: readonly StateSummary[];
  /** Cidades de todos os estados com dados, em ordem alfabética. */
  readonly cities: readonly SearchCity[];
  /** Sigla do estado com uma cidade só → código dela (o Distrito Federal e Brasília). */
  readonly soleCities: ReadonlyMap<string, string>;
}

/** Os estados com dados e as cidades deles, para a busca por nome. */
export function useSearchCities(): Loaded<SearchData> {
  const states = useStates();
  const cities = useCitiesOf(states.data?.map((s) => s.code) ?? []);
  const loaded = combine<[StateSummary[], ...StateCities[]]>(states, ...cities);
  if (loaded.status !== 'ready') return loaded;
  const [stateList, ...cityLists] = loaded.data;
  const entries = stateList.flatMap((state, i) => {
    const list = cityLists[i];
    return list ? [{ state, cities: list }] : [];
  });
  const soleCities = new Map(
    entries.flatMap(({ state, cities: list }) => {
      const only = soleCity(list);
      return only ? [[state.code, only.code] as const] : [];
    }),
  );
  return { status: 'ready', data: { states: stateList, cities: searchCities(entries), soleCities } };
}
