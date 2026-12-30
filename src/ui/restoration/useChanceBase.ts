import { useMemo } from 'react';
import { useMeta, useMunicipalities, useStateOverview } from '../../application/queries/queries.ts';
import type { Meta } from '../../domain/models/meta.ts';
import type { StateCities } from '../../domain/models/municipality.ts';
import type { OutageGuide } from '../../domain/models/outageGuide.ts';
import type { RestorationCurve } from '../../domain/models/restoration.ts';
import type { StateOverview } from '../../domain/models/state.ts';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { servedCities } from '../../domain/rules/restoration/cities.ts';
import { soleCity } from '../../domain/rules/soleCity.ts';
import { combine, type Loaded } from '../pages/combineQueries.ts';

/** O que a conta usa, seja qual for a cidade. */
export interface ChanceBase {
  readonly meta: Meta;
  /** A curva do estado, para a cidade que não tem a dela. */
  readonly stateCurve: RestorationCurve;
  /** As cidades da distribuidora, em ordem alfabética. */
  readonly cities: readonly SearchCity[];
  /** Quando a distribuidora só atende uma cidade, não há o que perguntar. */
  readonly onlyCity: SearchCity | null;
  /** Códigos das cidades com dados próprios. */
  readonly withSheet: ReadonlySet<string>;
  /** O estado tem uma cidade só: os números dela são os dele. */
  readonly sole: boolean;
}

/** Nulo onde a conta não existe: estado ainda sem a curva ou distribuidora sem cidade na base. */
function chanceBase(guide: OutageGuide, [meta, state, listing]: readonly [Meta, StateOverview, StateCities]): ChanceBase | null {
  const cities = servedCities(meta.state, listing, guide.code);
  if (state.restoration === null || cities.length === 0) return null;
  return {
    meta,
    stateCurve: state.restoration,
    cities,
    onlyCity: cities.length === 1 ? (cities[0] ?? null) : null,
    withSheet: new Set(listing.withSheet.map((city) => city.code)),
    sole: soleCity(listing) !== null,
  };
}

/** Os dados do estado da distribuidora, para a chance de a luz voltar. */
export function useChanceBase(guide: OutageGuide): Loaded<ChanceBase | null> {
  const meta = useMeta(guide.state);
  const state = useStateOverview(meta.data?.state ?? null);
  const listing = useMunicipalities(guide.state);
  const base = useMemo(
    () => (meta.data && state.data && listing.data ? chanceBase(guide, [meta.data, state.data, listing.data]) : null),
    [guide, meta.data, state.data, listing.data],
  );
  const loaded = combine<[Meta, StateOverview, StateCities]>(meta, state, listing);
  return loaded.status === 'ready' ? { status: 'ready', data: base } : loaded;
}
