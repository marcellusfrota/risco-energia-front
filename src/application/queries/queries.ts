import { skipToken, useQueries, useQuery } from '@tanstack/react-query';
import type { StateRef } from '../../domain/models/states.ts';
import { useGateway } from '../GatewayContext.tsx';

/** Chaves do cache, por estado. Os dados mudam uma vez por dia; a API manda guardar por 5 minutos. */
export const queryKeys = {
  states: ['states'],
  meta: (state: string) => ['meta', state],
  state: (state: string) => ['state', state],
  municipalities: (state: string) => ['municipalities', state],
  municipality: (code: string) => ['municipality', code],
  showcase: ['showcase'],
  distributors: (state: string) => ['distributors', state],
  distributor: (state: string, code: string) => ['distributor', state, code],
  appliances: ['appliances'],
  applianceModels: (group: string) => ['appliance-models', group],
} as const;

export function useStates() {
  const gateway = useGateway();
  return useQuery({ queryKey: queryKeys.states, queryFn: ({ signal }) => gateway.listStates(signal) });
}

/** Nas consultas abaixo, `null` quer dizer "nada a buscar ainda" (estado desconhecido ou carregando). */
export function useMeta(state: string | null) {
  const gateway = useGateway();
  return useQuery({
    queryKey: queryKeys.meta(state ?? ''),
    queryFn: state === null ? skipToken : ({ signal }) => gateway.getMeta(state, signal),
  });
}

export function useStateOverview(state: StateRef | null) {
  const gateway = useGateway();
  return useQuery({
    queryKey: queryKeys.state(state?.code ?? ''),
    queryFn: state === null ? skipToken : ({ signal }) => gateway.getState(state, signal),
  });
}

export function useMunicipalities(state: string | null) {
  const gateway = useGateway();
  return useQuery({
    queryKey: queryKeys.municipalities(state ?? ''),
    queryFn: state === null ? skipToken : ({ signal }) => gateway.listMunicipalities(state, signal),
  });
}

/** `code` nulo: nada a buscar (o estado, uma cidade sem ficha ou um código fora da lista). */
export function useMunicipality(code: string | null) {
  const gateway = useGateway();
  return useQuery({
    queryKey: queryKeys.municipality(code ?? ''),
    queryFn: code === null ? skipToken : ({ signal }) => gateway.getMunicipality(code, signal),
  });
}

/** As cidades de vários estados (a busca da tela inicial), com o mesmo cache de `useMunicipalities`. */
export function useCitiesOf(states: readonly string[]) {
  const gateway = useGateway();
  return useQueries({
    queries: states.map((state) => ({
      queryKey: queryKeys.municipalities(state),
      queryFn: ({ signal }: { signal: AbortSignal }) => gateway.listMunicipalities(state, signal),
    })),
  });
}

export function useShowcase() {
  const gateway = useGateway();
  return useQuery({ queryKey: queryKeys.showcase, queryFn: ({ signal }) => gateway.getShowcase(signal) });
}

/** As distribuidoras de um estado; `null`: nada a buscar. */
export function useDistributorList(state: string | null) {
  const gateway = useGateway();
  return useQuery({
    queryKey: queryKeys.distributors(state ?? ''),
    queryFn: state === null ? skipToken : ({ signal }) => gateway.listDistributors(state, signal),
  });
}

/** As listagens de vários estados (para achar o estado de uma distribuidora), com o mesmo cache. */
export function useDistributorLists(states: readonly string[]) {
  const gateway = useGateway();
  return useQueries({
    queries: states.map((state) => ({
      queryKey: queryKeys.distributors(state),
      queryFn: ({ signal }: { signal: AbortSignal }) => gateway.listDistributors(state, signal),
    })),
  });
}

/** A página de uma distribuidora; `null` em qualquer um dos dois: nada a buscar ainda. */
export function useDistributorPage(state: string | null, code: string | null) {
  const gateway = useGateway();
  return useQuery({
    queryKey: queryKeys.distributor(state ?? '', code ?? ''),
    queryFn: state === null || code === null ? skipToken : ({ signal }) => gateway.getDistributor(state, code, signal),
  });
}

/** Os tipos de aparelho da calculadora de energia solar. */
export function useAppliances() {
  const gateway = useGateway();
  return useQuery({ queryKey: queryKeys.appliances, queryFn: ({ signal }) => gateway.listAppliances(signal) });
}

/** Os modelos medidos de um grupo; `null`: nada a buscar. */
export function useApplianceModels(group: string | null) {
  const gateway = useGateway();
  return useQuery({
    queryKey: queryKeys.applianceModels(group ?? ''),
    queryFn: group === null ? skipToken : ({ signal }) => gateway.listApplianceModels(group, signal),
  });
}
