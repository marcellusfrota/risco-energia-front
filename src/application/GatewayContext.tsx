import { createContext, type ReactNode, use } from 'react';
import type { LuzometroGateway } from './ports/luzometroGateway.ts';

const GatewayContext = createContext<LuzometroGateway | null>(null);

/** Injeção da porta de dados: a aplicação passa o adaptador HTTP; os testes, uma porta falsa. */
export function GatewayProvider({ gateway, children }: { gateway: LuzometroGateway; children: ReactNode }) {
  return <GatewayContext value={gateway}>{children}</GatewayContext>;
}

export function useGateway(): LuzometroGateway {
  const gateway = use(GatewayContext);
  if (!gateway) throw new Error('useGateway precisa de um GatewayProvider acima.');
  return gateway;
}
