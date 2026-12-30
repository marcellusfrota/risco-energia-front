import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { GatewayProvider } from '../application/GatewayContext.tsx';
import { InstallerProvider } from '../application/InstallerContext.tsx';
import { LastDistributorProvider } from '../application/LastDistributorContext.tsx';
import type { AppInstaller } from '../application/ports/appInstaller.ts';
import type { LastDistributorStore } from '../application/ports/lastDistributor.ts';
import type { LuzometroGateway } from '../application/ports/luzometroGateway.ts';
import type { SolarDraftStore } from '../application/ports/solarDraft.ts';
import { createQueryClient } from '../application/queryClient.ts';
import { SolarDraftProvider } from '../application/SolarDraftContext.tsx';
import { LiveAnnouncerProvider } from '../ui/components/LiveAnnouncer.tsx';
import { TooltipProvider } from '../ui/components/Tooltip.tsx';

interface Props {
  readonly gateway: LuzometroGateway;
  readonly queryClient?: QueryClient;
  /** Sem ele, o convite para instalar nunca aparece. */
  readonly installer?: AppInstaller;
  /** Sem ele, a lista da calculadora vale só enquanto a página está aberta. */
  readonly solarDraft?: SolarDraftStore;
  /** Sem ele, a última distribuidora vale só enquanto a página está aberta. */
  readonly lastDistributor?: LastDistributorStore;
  readonly children: ReactNode;
}

/** Composição: cache, porta de dados, instalação, o que fica guardado no aparelho, anúncios para leitor de tela e dica flutuante. */
export function AppProviders({ gateway, queryClient, installer, solarDraft, lastDistributor, children }: Props) {
  const [client] = useState(() => queryClient ?? createQueryClient());
  return (
    <QueryClientProvider client={client}>
      <GatewayProvider gateway={gateway}>
        <InstallerProvider installer={installer}>
          <SolarDraftProvider store={solarDraft}>
            <LastDistributorProvider store={lastDistributor}>
              <LiveAnnouncerProvider>
                <TooltipProvider>{children}</TooltipProvider>
              </LiveAnnouncerProvider>
            </LastDistributorProvider>
          </SolarDraftProvider>
        </InstallerProvider>
      </GatewayProvider>
    </QueryClientProvider>
  );
}
