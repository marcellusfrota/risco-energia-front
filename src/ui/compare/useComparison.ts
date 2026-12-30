import { formatList } from '../../domain/format/text.ts';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { type CityComparison, compareCities } from '../../domain/rules/compare/comparison.ts';
import { NO_COMPARISON, NO_SHARED_MONTHS, noCityData, noComparison, OTHER_CITY } from '../../domain/rules/compare/texts.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { reasonText } from '../../domain/rules/withoutSheet.ts';
import { type PlaceBaseData, type PlaceState, usePlaceBase } from '../pages/usePlaceBase.ts';

export type ComparisonLoad =
  | { readonly status: 'loading' }
  /** `cities`: "Sobral" ou "Sobral e Fortaleza". */
  | { readonly status: 'error'; readonly cities: string; readonly retry: () => void }
  | { readonly status: 'none'; readonly title: string; readonly reason: string }
  | { readonly status: 'ready'; readonly comparison: CityComparison };

type Load = PlaceState<PlaceBaseData>;

/** Por que uma cidade da lista não entra na comparação; nula quando entra ou ainda não se sabe. */
function absence(load: Load, name: string): string | null {
  switch (load.status) {
    case 'unknown':
      return noCityData(name);
    case 'withoutSheet': {
      const { meta, city } = load.data;
      return reasonText(city.reason, city.name, statePhrases(meta.state).of, meta.forecast.dataUntil);
    }
    case 'ready':
      return load.data.place.kind === 'municipality' && load.data.place.hours !== null ? null : noCityData(name);
    case 'loading':
    case 'error':
      return null;
  }
}

function comparisonOf(first: Load, second: Load): CityComparison | null {
  if (first.status !== 'ready' || second.status !== 'ready') return null;
  const [mine, other] = [first.data.place, second.data.place];
  if (mine.kind !== 'municipality' || other.kind !== 'municipality') return null;
  return compareCities({ city: mine, meta: first.data.meta }, { city: other, meta: second.data.meta });
}

/** As duas cidades lado a lado ou por que não dá para comparar. */
export function useComparison(first: SearchCity, second: SearchCity): ComparisonLoad {
  const [mine, other] = [usePlaceBase(first.code), usePlaceBase(second.code)];
  const both = [{ load: mine, name: first.name }, { load: other, name: second.name }];
  for (const { load, name } of both) {
    const reason = absence(load, name);
    if (reason !== null) return { status: 'none', title: noComparison(name), reason: `${reason} ${OTHER_CITY}` };
  }
  const failed = both.flatMap(({ load, name }) => (load.status === 'error' ? [{ name, retry: load.retry }] : []));
  if (failed.length > 0) {
    return {
      status: 'error',
      cities: formatList(failed.map(({ name }) => name)),
      retry: () => { failed.forEach(({ retry }) => { retry(); }); },
    };
  }
  if (mine.status !== 'ready' || other.status !== 'ready') return { status: 'loading' };
  const comparison = comparisonOf(mine, other);
  return comparison ? { status: 'ready', comparison } : { status: 'none', title: NO_COMPARISON, reason: NO_SHARED_MONTHS };
}
