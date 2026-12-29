import { NotFoundError } from '../../application/errors.ts';
import { useDistributorLists, useStates } from '../../application/queries/queries.ts';
import type { DistributorSummary } from '../../domain/models/distributorList.ts';
import type { Loaded } from '../pages/combineQueries.ts';

/** As distribuidoras de todos os estados, com o preço. Estado sem a lista publicada fica de fora. */
export function usePricedDistributors(): Loaded<readonly DistributorSummary[]> {
  const states = useStates();
  const lists = useDistributorLists((states.data ?? []).map(({ code }) => code));
  const failed = [states, ...lists].filter(({ error }) => error !== null && !(error instanceof NotFoundError));
  if (failed.length > 0) return { status: 'error', retry: () => { for (const query of failed) void query.refetch(); } };
  if (states.data === undefined || lists.some(({ isPending }) => isPending)) return { status: 'loading' };
  return { status: 'ready', data: lists.flatMap(({ data }) => data?.items ?? []) };
}
