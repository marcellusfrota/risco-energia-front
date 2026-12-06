import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { GatewayProvider } from '../application/GatewayContext.tsx';
import type { LuzometroGateway } from '../application/ports/luzometroGateway.ts';
import { createQueryClient } from '../application/queryClient.ts';
import { LiveAnnouncerProvider } from '../ui/components/LiveAnnouncer.tsx';
import { TooltipProvider } from '../ui/components/Tooltip.tsx';

interface Props {
  readonly gateway: LuzometroGateway;
  readonly queryClient?: QueryClient;
  readonly children: ReactNode;
}

/** Composição: cache, porta de dados, anúncios para leitor de tela e dica flutuante. */
export function AppProviders({ gateway, queryClient, children }: Props) {
  const [client] = useState(() => queryClient ?? createQueryClient());
  return (
    <QueryClientProvider client={client}>
      <GatewayProvider gateway={gateway}>
        <LiveAnnouncerProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </LiveAnnouncerProvider>
      </GatewayProvider>
    </QueryClientProvider>
  );
}
