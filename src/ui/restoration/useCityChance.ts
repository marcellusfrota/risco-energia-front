import { useMunicipality } from '../../application/queries/queries.ts';
import type { Municipality } from '../../domain/models/municipality.ts';
import type { RestorationCurve } from '../../domain/models/restoration.ts';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { basisText } from '../../domain/rules/restoration/texts.ts';
import { combine, type Loaded } from '../pages/combineQueries.ts';
import type { ChanceBase } from './useChanceBase.ts';

export interface CityChance {
  readonly curve: RestorationCurve;
  /** De onde vem o número. */
  readonly basis: string;
}

/** A curva de uma cidade; a que não tem a dela usa a do estado. Nulo: nenhuma cidade ainda. */
export function useCityChance(base: ChanceBase, city: SearchCity | null): Loaded<CityChance> | null {
  const { meta, stateCurve, sole } = base;
  const hasSheet = city !== null && base.withSheet.has(city.code);
  const sheet = useMunicipality(hasSheet ? city.code : null);
  if (city === null) return null;
  const chance = (curve: RestorationCurve, records: number | null): Loaded<CityChance> => ({
    status: 'ready',
    data: { curve, basis: basisText({ city: city.name, records, alone: sole, state: meta.state, sheet: meta.sheet }) },
  });
  if (!hasSheet) return chance(stateCurve, null);
  const loaded = combine<[Municipality]>(sheet);
  if (loaded.status !== 'ready') return loaded;
  const [{ restoration, duration }] = loaded.data;
  return restoration === null ? chance(stateCurve, null) : chance(restoration, duration?.records ?? 0);
}
