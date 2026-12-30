import type { StateCities } from '../../models/municipality.ts';
import type { StateIdentity } from '../../models/states.ts';
import { type SearchCity, searchCities } from '../citySearch.ts';

/** As cidades que uma distribuidora atende, com e sem ficha, em ordem alfabética. */
export function servedCities(state: StateIdentity, cities: StateCities, distributor: string): SearchCity[] {
  return searchCities([{ state, cities }]).filter((city) => city.distributors.includes(distributor));
}

/** A primeira das cidades lembradas que está na lista: a de outra distribuidora não serve aqui. */
export function knownCity(cities: readonly SearchCity[], remembered: readonly (string | null)[]): SearchCity | null {
  return remembered.map((code) => cities.find((city) => city.code === code)).find((city) => city !== undefined) ?? null;
}
