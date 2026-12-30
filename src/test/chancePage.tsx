import { fireEvent, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import { App } from '../app/App.tsx';
import { fakeGateway } from './fakeGateway.ts';
import { outageMemory } from './outageMemory.ts';
import { renderWithProviders } from './render.tsx';

export const AREA = 'A chance de a luz voltar';
export const ENEL_CE = '#sem-luz=enel-ce';

export function openPage(hash: string, gateway = fakeGateway(), memory = outageMemory()) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />, gateway, undefined, undefined, memory);
}

export const area = () => screen.findByRole('region', { name: AREA });

/** O relógio anda sozinho nos testes; `now` é o horário em que a página abre. */
export async function openAt(now: Date, hash = ENEL_CE, gateway = fakeGateway(), memory = outageMemory()) {
  vi.useFakeTimers({ now, shouldAdvanceTime: true });
  openPage(hash, gateway, memory);
  await screen.findByLabelText('Desde que horas?');
  return within(await area());
}

export const at = (hour: number, minute = 0) => new Date(2026, 11, 30, hour, minute);
export const cityField = () => screen.getByRole('combobox', { name: 'Cidade' });
export const timeField = () => screen.getByLabelText('Desde que horas?');
export const dayField = () => screen.getByRole('combobox', { name: 'Dia' });
export const fill = (field: HTMLElement, value: string) => { fireEvent.change(field, { target: { value } }); };
export const seeChance = () => { fireEvent.click(screen.getByRole('button', { name: 'Ver a chance' })); };

export function ask(city: string, time: string) {
  fill(cityField(), city);
  fill(timeField(), time);
  seeChance();
}
