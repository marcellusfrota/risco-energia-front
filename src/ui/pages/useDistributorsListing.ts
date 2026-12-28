import { NotFoundError } from '../../application/errors.ts';
import { useDistributorList, useStates } from '../../application/queries/queries.ts';
import type { DistributorList } from '../../domain/models/distributorList.ts';
import { statesByName } from '../../domain/models/stateChoice.ts';
import type { StateSummary } from '../../domain/models/states.ts';
import type { Loaded } from './combineQueries.ts';

export interface DistributorsListing {
  readonly state: StateSummary;
  /** Os outros estados com dados, em ordem alfabética, para trocar de lista. */
  readonly otherStates: readonly StateSummary[];
  readonly list: DistributorList;
}

/** `unknown`: o estado não está na base ou ainda não tem as páginas publicadas (volta à busca). */
export type DistributorsLoad = Loaded<DistributorsListing> | { readonly status: 'unknown' };

/** A listagem das distribuidoras de um estado; o código do endereço só vira pedido se for de um estado da base. */
export function useDistributorsListing(state: string): DistributorsLoad {
  const states = useStates();
  const ref = states.data?.find((s) => s.code === state) ?? null;
  const list = useDistributorList(ref?.code ?? null);
  if (states.isError) return { status: 'error', retry: () => { void states.refetch(); } };
  if (states.data === undefined) return { status: 'loading' };
  if (ref === null) return { status: 'unknown' };
  if (list.error instanceof NotFoundError) return { status: 'unknown' };
  if (list.isError) return { status: 'error', retry: () => { void list.refetch(); } };
  if (list.data === undefined) return { status: 'loading' };
  return { status: 'ready', data: { state: ref, otherStates: statesByName(states.data).filter((s) => s !== ref), list: list.data } };
}
