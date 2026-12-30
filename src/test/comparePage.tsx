import { fireEvent, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import { App } from '../app/App.tsx';
import type { Municipality } from '../domain/models/municipality.ts';
import { fakeGateway } from './fakeGateway.ts';
import { cacapavaSide, fortalezaSide, saoPauloSide } from './fixtures-compare.ts';
import { renderWithProviders } from './render.tsx';

export const COMPARE = '#comparar-cidades';
export const FORTALEZA_SAO_PAULO = '#comparar=2304400,3550308';

const CITIES: readonly Municipality[] = [fortalezaSide.city, saoPauloSide.city, cacapavaSide.city];
const cityOf = (code: string) => {
  const city = CITIES.find((c) => c.code === code);
  return city ? Promise.resolve(city) : Promise.reject(new Error(`Sem dados de teste para ${code}`));
};

/** Fortaleza, São Paulo e Caçapava com as horas de cada mês. */
export const compareGateway = (overrides: Parameters<typeof fakeGateway>[0] = {}) =>
  fakeGateway({ getMunicipality: vi.fn(cityOf), ...overrides });

export function openCompare(hash = COMPARE, gateway = compareGateway()) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />, gateway);
}

export const firstField = () => screen.getByRole('combobox', { name: 'Cidade' });
export const secondField = () => screen.getByRole('combobox', { name: 'Outra cidade' });
export const findFields = () => screen.findByRole('combobox', { name: 'Outra cidade' });
export const type = (field: HTMLElement, city: string) => { fireEvent.change(field, { target: { value: city } }); };
export const press = (name: string) => { fireEvent.click(screen.getByRole('button', { name })); };

export function askCompare(first: string, second: string) {
  type(firstField(), first);
  type(secondField(), second);
  press('Comparar');
}

const main = () => within(screen.getByRole('main'));
/** O resultado, pelo nome da área: o veredito ou, sem ele, as duas cidades. */
export const findResult = (name: string) => main().findByRole('region', { name });
export const queryResult = () => main().queryByRole('region', { name: /sem luz|lado a lado/ });
