import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { GatewayProvider } from '../application/GatewayContext.tsx';
import { InstallerProvider } from '../application/InstallerContext.tsx';
import type { AppInstaller } from '../application/ports/appInstaller.ts';
import type { LuzometroGateway } from '../application/ports/luzometroGateway.ts';
import { createQueryClient } from '../application/queryClient.ts';
import { LiveAnnouncerProvider } from '../ui/components/LiveAnnouncer.tsx';
import { TooltipProvider } from '../ui/components/Tooltip.tsx';

interface Props {
  readonly gateway: LuzometroGateway;
  readonly queryClient?: QueryClient;
  /** Sem ele, o convite para instalar nunca aparece. */
  readonly installer?: AppInstaller;
  readonly children: ReactNode;
}

/** Composição: cache, porta de dados, instalação, anúncios para leitor de tela e dica flutuante. */
export function AppProviders({ gateway, queryClient, installer, children }: Props) {
  const [client] = useState(() => queryClient ?? createQueryClient());
  return (
    <QueryClientProvider client={client}>
      <GatewayProvider gateway={gateway}>
        <InstallerProvider installer={installer}>
          <LiveAnnouncerProvider>
            <TooltipProvider>{children}</TooltipProvider>
          </LiveAnnouncerProvider>
        </InstallerProvider>
      </GatewayProvider>
    </QueryClientProvider>
  );
}
