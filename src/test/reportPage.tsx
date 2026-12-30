import { fireEvent, screen, within } from '@testing-library/react';
import { App } from '../app/App.tsx';
import { fakeGateway } from './fakeGateway.ts';
import { renderWithProviders } from './render.tsx';

export const REPORT = '#relatorio-do-municipio';

export function openReport(hash = REPORT, gateway = fakeGateway()) {
  window.history.replaceState(null, '', `/${hash}`);
  return renderWithProviders(<App />, gateway);
}

export const findCityField = () => screen.findByRole('combobox', { name: 'Cidade' });
export const cityField = () => screen.getByRole('combobox', { name: 'Cidade' });
export const typeCity = (city: string) => { fireEvent.change(cityField(), { target: { value: city } }); };
export const press = (name: string) => { fireEvent.click(screen.getByRole('button', { name })); };

export function askReport(city: string) {
  typeCity(city);
  press('Ver relatório');
}

/** A folha na tela. A cópia que vai para o papel fica fora do conteúdo principal. */
export const findSheet = (title: string) => within(screen.getByRole('main')).findByRole('region', { name: title });
export const querySheet = () => within(screen.getByRole('main')).queryByRole('region', { name: /^(Falta de luz em|Relatório de) / });
export const paper = () => Array.from(document.querySelectorAll<HTMLElement>('body > [data-print-sheet]'));
