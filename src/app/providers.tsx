import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useState } from 'react';
import { GatewayProvider } from '../application/GatewayContext.tsx';
import { InstallerProvider } from '../application/InstallerContext.tsx';
import { OutageMemoryProvider } from '../application/OutageMemoryContext.tsx';
import type { AppInstaller } from '../application/ports/appInstaller.ts';
import type { LuzometroGateway } from '../application/ports/luzometroGateway.ts';
import type { OutageMemory } from '../application/ports/outageMemory.ts';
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
  /** Sem ela, a distribuidora e a cidade valem só enquanto a página está aberta. */
  readonly outageMemory?: OutageMemory;
  readonly children: ReactNode;
}

/** Composição: cache, porta de dados, instalação, o que fica guardado no aparelho, anúncios para leitor de tela e dica flutuante. */
export function AppProviders({ gateway, queryClient, installer, solarDraft, outageMemory, children }: Props) {
  const [client] = useState(() => queryClient ?? createQueryClient());
  return (
    <QueryClientProvider client={client}>
      <GatewayProvider gateway={gateway}>
        <InstallerProvider installer={installer}>
          <SolarDraftProvider store={solarDraft}>
            <OutageMemoryProvider memory={outageMemory}>
              <LiveAnnouncerProvider>
                <TooltipProvider>{children}</TooltipProvider>
              </LiveAnnouncerProvider>
            </OutageMemoryProvider>
          </SolarDraftProvider>
        </InstallerProvider>
      </GatewayProvider>
    </QueryClientProvider>
  );
}
