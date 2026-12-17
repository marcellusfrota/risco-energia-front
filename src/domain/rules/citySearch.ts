import { compareNames, slugify } from '../format/text.ts';
import type { StateCities } from '../models/municipality.ts';
import type { StateIdentity } from '../models/states.ts';

/** Uma cidade na busca da tela inicial, com ou sem ficha. */
export interface SearchCity {
  readonly code: string;
  readonly name: string;
  /** Sigla do estado em minúsculas (`sp`). */
  readonly state: string;
  /** Sigla como se escreve (`SP`). */
  readonly abbreviation: string;
}

/** Como a cidade aparece na lista: "Campinas (SP)". */
export function searchLabel(city: SearchCity): string {
  return `${city.name} (${city.abbreviation})`;
}

const byNameThenState = (a: SearchCity, b: SearchCity) =>
  compareNames(a.name, b.name) || compareNames(a.abbreviation, b.abbreviation);

/** As cidades dos estados com dados, com e sem ficha, em ordem alfabética. */
export function searchCities(
  entries: readonly { readonly state: StateIdentity; readonly cities: StateCities }[],
): SearchCity[] {
  return entries
    .flatMap(({ state, cities }) =>
      [...cities.withSheet, ...cities.withoutSheet].map((c) => ({
        code: c.code,
        name: c.name,
        state: state.code,
        abbreviation: state.abbreviation,
      })),
    )
    .sort(byNameThenState);
}

/** Sugestões da lista: só as cidades do estado marcado no seletor, na mesma ordem. */
export function citiesIn(cities: readonly SearchCity[], state: string): SearchCity[] {
  return cities.filter((c) => c.state === state);
}

/**
 * A cidade digitada, sem acento nem diferença de maiúscula: vale o nome ou o nome com a sigla
 * ("Campinas (SP)"). Procura primeiro no estado marcado no seletor; se o nome não estiver nele,
 * acha a cidade nos outros estados, para quem digitou o nome inteiro não ficar sem resposta.
 */
export function findCity(cities: readonly SearchCity[], typed: string, preferredState: string): SearchCity | null {
  const key = slugify(typed);
  if (key === '') return null;
  const byLabel = cities.find((c) => slugify(searchLabel(c)) === key);
  if (byLabel) return byLabel;
  const byName = cities.filter((c) => slugify(c.name) === key);
  return byName.find((c) => c.state === preferredState) ?? byName[0] ?? null;
}
