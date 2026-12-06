import { useQuery } from '@tanstack/react-query';
import { useGateway } from '../GatewayContext.tsx';

/** Chaves do cache. Os dados mudam uma vez por dia; a API manda guardar por 5 minutos. */
export const queryKeys = {
  meta: ['meta'],
  state: ['state'],
  municipalities: ['municipalities'],
  municipality: (code: string) => ['municipality', code],
  showcase: ['showcase'],
} as const;

export function useMeta() {
  const gateway = useGateway();
  return useQuery({ queryKey: queryKeys.meta, queryFn: ({ signal }) => gateway.getMeta(signal) });
}

export function useStateOverview() {
  const gateway = useGateway();
  return useQuery({ queryKey: queryKeys.state, queryFn: ({ signal }) => gateway.getState(signal) });
}

export function useMunicipalities() {
  const gateway = useGateway();
  return useQuery({
    queryKey: queryKeys.municipalities,
    queryFn: ({ signal }) => gateway.listMunicipalities(signal),
  });
}

/** `code` nulo: nada a buscar (o estado, ou um município que não está na lista). */
export function useMunicipality(code: string | null) {
  const gateway = useGateway();
  return useQuery({
    queryKey: queryKeys.municipality(code ?? ''),
    queryFn: ({ signal }) => gateway.getMunicipality(code ?? '', signal),
    enabled: code !== null,
  });
}

export function useShowcase() {
  const gateway = useGateway();
  return useQuery({ queryKey: queryKeys.showcase, queryFn: ({ signal }) => gateway.getShowcase(signal) });
}
