import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { nullPage, piratiningaPage, spSummary as SP } from '../../../test/fixtures-distributors.ts';
import { renderWithProviders } from '../../../test/render.tsx';
import { HourScreen } from './HourScreen.tsx';

describe('tela da hora do dia', () => {
  it('24 barras, o pico escrito e a tabela', () => {
    renderWithProviders(<HourScreen data={{ state: SP, page: piratiningaPage }} />);
    expect(screen.getByRole('heading', { level: 2, name: 'A que horas as interrupções começam' })).toBeInTheDocument();
    const chart = screen.getByRole('group', { name: 'Parte das interrupções que começam em cada hora do dia' });
    expect(within(chart).getAllByRole('img')).toHaveLength(24);
    expect(within(chart).getByRole('img', { name: 'das 17h às 18h: 10% das interrupções' })).toBeInTheDocument();
    expect(screen.getByText('O horário em que mais interrupções começam é das 17h às 18h.')).toBeInTheDocument();
    const body = screen.getByRole('table').querySelector('tbody') as HTMLElement;
    expect(within(body).getAllByRole('row')).toHaveLength(24);
    expect(screen.getByText('De janeiro a outubro de 2026.')).toBeInTheDocument();
  });

  it('sem parcelas, a frase de falta de dado', () => {
    renderWithProviders(<HourScreen data={{ state: SP, page: nullPage }} />);
    expect(screen.getByText('Não há registros suficientes para ver a hora do dia.')).toBeInTheDocument();
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });
});
