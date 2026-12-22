import { NotFoundError } from '../../application/errors.ts';
import { useDistributorLists, useDistributorPage, useStates } from '../../application/queries/queries.ts';
import { distributorCodeOf } from '../../domain/rules/distributor/addresses.ts';
import type { DistributorData } from '../screens/distributor/distributorData.ts';
import type { Loaded } from './combineQueries.ts';

/** `unknown`: o endereço não é de uma distribuidora desta base (volta à busca). */
export type DistributorLoad = Loaded<DistributorData> | { readonly status: 'unknown' };

const UNKNOWN: DistributorLoad = { status: 'unknown' };

/**
 * Dados da página de uma distribuidora. O slug fora do formato não vira pedido. O estado sai das
 * listagens de todos os estados; um estado que ainda não tem as páginas publicadas (404) conta
 * como estado sem distribuidoras, e não impede a página de uma distribuidora do outro.
 */
export function useDistributorData(slug: string): DistributorLoad {
  const code = distributorCodeOf(slug);
  const states = useStates();
  const refs = code === null ? [] : (states.data ?? []);
  const lists = useDistributorLists(refs.map((s) => s.code));
  const index = lists.findIndex((q) => q.data?.items.some((item) => item.code === code) === true);
  const state = index >= 0 ? (refs[index] ?? null) : null;
  const page = useDistributorPage(state?.code ?? null, state ? code : null);

  if (code === null) return UNKNOWN;
  if (states.isError) return { status: 'error', retry: () => { void states.refetch(); } };
  if (state === null) {
    const failed = lists.filter((q) => q.isError && !(q.error instanceof NotFoundError));
    if (failed.length > 0) return { status: 'error', retry: () => { for (const q of failed) void q.refetch(); } };
    const pending = states.data === undefined || lists.some((q) => q.data === undefined && !q.isError);
    return pending ? { status: 'loading' } : UNKNOWN;
  }
  if (page.error instanceof NotFoundError) return UNKNOWN;
  if (page.isError) return { status: 'error', retry: () => { void page.refetch(); } };
  if (page.data === undefined) return { status: 'loading' };
  return { status: 'ready', data: { state, page: page.data } };
}
