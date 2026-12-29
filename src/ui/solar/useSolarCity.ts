import type { UseQueryResult } from '@tanstack/react-query';
import { NotFoundError } from '../../application/errors.ts';
import {
  useDistributorList, useMunicipalities, useMunicipality, useStateOverview, useStates,
} from '../../application/queries/queries.ts';
import { compareNames } from '../../domain/format/text.ts';
import type { DistributorSummary } from '../../domain/models/distributorList.ts';
import type { SolarPlace } from '../../domain/rules/solar/report.ts';
import { stateOfMunicipality, statePhrases } from '../../domain/rules/states.ts';
import type { Loaded } from '../pages/combineQueries.ts';

export interface SolarCity extends SolarPlace {
  /** As distribuidoras entre as quais a pessoa escolhe, em ordem alfabética. */
  readonly choices: readonly DistributorSummary[];
  readonly distributor: DistributorSummary | null;
}

/** `none`: ninguém escolheu a cidade ainda; `unknown`: a guardada não está na base. */
export type SolarCityLoad = Loaded<SolarCity> | { readonly status: 'none' } | { readonly status: 'unknown' };

/** Só o erro que tentar de novo pode resolver: "não existe" conta como dado que falta. */
const failed = ({ error }: UseQueryResult) => error !== null && !(error instanceof NotFoundError);
const settled = ({ isPending, isEnabled }: UseQueryResult) => !isPending || !isEnabled;

/** O sol, a distribuidora com o preço e o tempo das quedas da cidade escolhida. */
export function useSolarCity(code: string | null, distributorCode: string | null): SolarCityLoad {
  const states = useStates();
  const uf = code === null ? null : stateOfMunicipality(code);
  const state = states.data?.find((s) => s.code === uf) ?? null;
  const cities = useMunicipalities(state?.code ?? null);
  const list = useDistributorList(state?.code ?? null);
  const withSheet = cities.data?.withSheet.find((c) => c.code === code);
  const city = withSheet ?? cities.data?.withoutSheet.find((c) => c.code === code);
  const sheet = useMunicipality(withSheet?.code ?? null);
  const duration = sheet.data?.duration ?? null;
  // O número do estado só entra quando a cidade não tem o dela.
  const needsState = city !== undefined && duration === null && settled(sheet);
  const overview = useStateOverview(needsState ? state : null);

  if (code === null) return { status: 'none' };
  const queries: readonly UseQueryResult[] = [states, cities, list, sheet, overview];
  if (queries.some(failed)) {
    return { status: 'error', retry: () => { for (const query of queries) if (failed(query)) void query.refetch(); } };
  }
  if (states.data !== undefined && state === null) return { status: 'unknown' };
  if (state === null || cities.data === undefined || !queries.every(settled)) return { status: 'loading' };
  if (city === undefined) return { status: 'unknown' };

  const all = [...(list.data?.items ?? [])].sort((a, b) => compareNames(a.name, b.name));
  const own = all.filter((d) => city.distributors.includes(d.code));
  // Sem saber quem atende a cidade, a pessoa escolhe entre todas as do estado.
  const choices = own.length > 0 ? own : all;
  const only = choices.length === 1 ? choices[0] : undefined;
  return {
    status: 'ready',
    data: {
      name: city.name,
      label: `${city.name} (${state.abbreviation})`,
      stateIn: statePhrases(state).in,
      sun: city.sun ?? null,
      choices,
      distributor: only ?? choices.find((d) => d.code === distributorCode) ?? null,
      duration,
      stateDuration: overview.data?.duration ?? null,
    },
  };
}
