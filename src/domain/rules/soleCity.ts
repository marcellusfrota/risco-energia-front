import type { MunicipalitySummary, StateCities } from '../models/municipality.ts';

/**
 * A única cidade de um estado, com ficha; nula nos estados com mais cidades. Nesse caso os números do
 * estado são os da cidade, e a página dela responde pelos dois: comparar um com o outro não diria nada.
 */
export function soleCity({ withSheet, withoutSheet }: StateCities): MunicipalitySummary | null {
  const [only] = withSheet;
  return only !== undefined && withSheet.length === 1 && withoutSheet.length === 0 ? only : null;
}

const NOTES: Readonly<Record<string, string>> = {
  df:
    'Os dados tratam o Distrito Federal como uma cidade só. Taguatinga, Ceilândia e as outras regiões ' +
    'entram no mesmo número.',
};

/** O estado que os dados tratam como uma cidade só (sigla em minúsculas): dá para saber antes de a lista de cidades chegar. */
export function isSoleCityState(state: string): boolean {
  return state in NOTES;
}

/** Por que o estado aparece como uma cidade só (sigla em minúsculas); nula se não há o que explicar. */
export function soleCityNote(state: string): string | null {
  return NOTES[state] ?? null;
}
