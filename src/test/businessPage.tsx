import { fireEvent, screen } from '@testing-library/react';
import { App } from '../app/App.tsx';
import { fakeGateway } from './fakeGateway.ts';
import { renderWithProviders } from './render.tsx';

export const BUSINESS = '#prepare-seu-negocio';

export async function openBusiness(gateway = fakeGateway()) {
  window.history.replaceState(null, '', `/${BUSINESS}`);
  const page = renderWithProviders(<App />, gateway);
  await screen.findByRole('combobox', { name: 'Cidade' });
  return page;
}

export const cityField = () => screen.getByRole('combobox', { name: 'Cidade' });
export const salesField = () => screen.getByRole('textbox', { name: 'Vendas por mês em reais' });
export const costField = () => screen.getByRole('textbox', { name: 'Custo a cada queda em reais' });
export const select = (name: string) => screen.getByRole('combobox', { name });
export const fill = (field: HTMLElement, value: string) => { fireEvent.change(field, { target: { value } }); };
export const press = (name: string) => { fireEvent.click(screen.getByRole('button', { name })); };

/** Preenche a cidade e as vendas, com o horário que já vem marcado, e calcula. */
export function calculate(city: string, sales = '50.000') {
  fill(cityField(), city);
  fill(salesField(), sales);
  press('Calcular');
}

export const findResult = (start: string | RegExp) => screen.findByRole('heading', { level: 2, name: start });
