import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { App } from '../app/App.tsx';
import type { LuzometroGateway } from '../application/ports/luzometroGateway.ts';
import { renderWithProviders } from './render.tsx';
import { solarGateway } from './solarGateway.ts';
import { goToStep } from './solarSteps.ts';

/** Abre a calculadora com a lista guardada, já no resultado. */
export async function openSolarResult(draft: unknown, gateway: LuzometroGateway = solarGateway()) {
  window.history.replaceState(null, '', '/#calculadora-solar');
  const store = { load: () => draft, save: vi.fn(), clear: vi.fn() };
  renderWithProviders(<App />, gateway, undefined, store);
  const user = userEvent.setup();
  const result = await goToStep(user, 'resultado');
  return { user, result, store };
}
