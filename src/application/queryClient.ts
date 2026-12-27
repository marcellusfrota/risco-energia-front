import { onlineManager, QueryClient } from '@tanstack/react-query';
import { NotFoundError } from './errors.ts';

const FIVE_MINUTES = 5 * 60 * 1000;

/**
 * Cache igual ao da API (5 minutos); "não existe" não se tenta de novo. Sem internet, a consulta falha
 * na hora, para a tela dizer o que houve em vez de carregar para sempre, e recomeça quando ela volta.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: FIVE_MINUTES,
        refetchOnWindowFocus: false,
        networkMode: 'always',
        refetchOnReconnect: true,
        retry: (failures, error) => onlineManager.isOnline() && !(error instanceof NotFoundError) && failures < 2,
      },
    },
  });
}
