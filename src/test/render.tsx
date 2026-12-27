import { QueryClient } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import type { AppInstaller } from '../application/ports/appInstaller.ts';
import type { LuzometroGateway } from '../application/ports/luzometroGateway.ts';
import { AppProviders } from '../app/providers.tsx';
import { fakeGateway } from './fakeGateway.ts';

/** Renderiza com os provedores reais e a porta falsa; sem novas tentativas nem cache entre testes. */
export function renderWithProviders(ui: ReactElement, gateway: LuzometroGateway = fakeGateway(), installer?: AppInstaller) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return {
    gateway,
    ...render(
      <AppProviders gateway={gateway} queryClient={queryClient} {...(installer && { installer })}>
        {ui}
      </AppProviders>,
    ),
  };
}
