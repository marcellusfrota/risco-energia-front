import type { UseQueryResult } from '@tanstack/react-query';
import { EMPTY_SHOWCASE, type Showcase } from '../../domain/models/showcase.ts';

export type Loaded<T> =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly retry: () => void }
  | { readonly status: 'ready'; readonly data: T };

type Results<T extends readonly unknown[]> = { [K in keyof T]: UseQueryResult<T[K]> };

/** Junta consultas obrigatórias: qualquer erro vira "erro" com uma única ação de tentar de novo. */
export function combine<T extends readonly unknown[]>(...queries: Results<T>): Loaded<T> {
  if (queries.some((q) => q.isError)) {
    return {
      status: 'error',
      retry: () => {
        for (const q of queries) if (q.isError) void q.refetch();
      },
    };
  }
  if (queries.some((q) => q.data === undefined)) return { status: 'loading' };
  return { status: 'ready', data: queries.map((q) => q.data) as unknown as T };
}

/** A vitrine é opcional (D-037): com erro, as telas seguem sem ela. `null` enquanto carrega. */
export function optionalShowcase(query: UseQueryResult<Showcase>): Showcase | null {
  if (query.isError) return EMPTY_SHOWCASE;
  return query.data ?? null;
}
