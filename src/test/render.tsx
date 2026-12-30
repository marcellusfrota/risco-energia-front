import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import type { AppInstaller } from '../application/ports/appInstaller.ts';
import type { LastDistributorStore } from '../application/ports/lastDistributor.ts';
import type { LuzometroGateway } from '../application/ports/luzometroGateway.ts';
import type { SolarDraftStore } from '../application/ports/solarDraft.ts';
import { AppProviders } from '../app/providers.tsx';
import { createQueryClient } from '../application/queryClient.ts';
import { fakeGateway } from './fakeGateway.ts';

/** Renderiza com os provedores e as consultas de verdade e a porta falsa; sem novas tentativas nem cache entre testes. */
export function renderWithProviders(
  ui: ReactElement,
  gateway: LuzometroGateway = fakeGateway(),
  installer?: AppInstaller,
  solarDraft?: SolarDraftStore,
  lastDistributor?: LastDistributorStore,
) {
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({ queries: { ...queryClient.getDefaultOptions().queries, retry: false } });
  return {
    gateway,
    ...render(
      <AppProviders
        gateway={gateway}
        queryClient={queryClient}
        {...(installer && { installer })}
        {...(solarDraft && { solarDraft })}
        {...(lastDistributor && { lastDistributor })}
      >
        {ui}
      </AppProviders>,
    ),
  };
}
