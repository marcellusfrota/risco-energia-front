import { QueryClient } from '@tanstack/react-query';
import { NotFoundError } from './errors.ts';

const FIVE_MINUTES = 5 * 60 * 1000;

/** Cache igual ao da API (5 minutos); "não existe" não se tenta de novo. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: FIVE_MINUTES,
        refetchOnWindowFocus: false,
        retry: (failures, error) => !(error instanceof NotFoundError) && failures < 2,
      },
    },
  });
}
