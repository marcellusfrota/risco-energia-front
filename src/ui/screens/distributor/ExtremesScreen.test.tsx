import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EXCLUSION_CAVEAT, EXCLUSION_EXPLAINED, EXCLUSION_LABELS, EXCLUSION_ORDER } from '../../../domain/rules/distributor/extremes.ts';
import { nullPage, piratiningaPage, spSummary as SP } from '../../../test/fixtures-distributors.ts';
import { renderWithProviders } from '../../../test/render.tsx';
import { ExtremesScreen } from './ExtremesScreen.tsx';

const NO_YEARS_NOTE = 'Os motivos de 2018 a 2025 ficam de fora até os códigos serem confirmados no dicionário oficial da ANEEL.';

describe('tela dos dias extremos', () => {
  it('dos 10 piores dias, os 5 primeiros com a data e a parte (QA de 2026-12-22)', () => {
    renderWithProviders(<ExtremesScreen data={{ state: SP, page: piratiningaPage }} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Os dias extremos' })).toBeInTheDocument();
    expect(screen.getByText('23%')).toBeInTheDocument();
    const items = within(screen.getByRole('list', { name: 'Os 10 piores dias' })).getAllByRole('listitem');
    expect(items).toHaveLength(5);
    expect(screen.getByRole('button', { name: 'Mostrar os 10 dias' })).toBeInTheDocument();
    expect(items[0]).toHaveTextContent('10/01/2026');
    expect(items[0]).toHaveTextContent('4%');
  });

  it('motivos declarados, um por linha, com a ressalva', () => {
    renderWithProviders(<ExtremesScreen data={{ state: SP, page: piratiningaPage }} />);
    const figure = screen.getByRole('figure', { name: 'Motivo declarado, de janeiro a outubro de 2026, sem setembro' });
    const rows = within(figure).getAllByRole('listitem');
    expect(rows.map((r) => r.textContent)).toEqual(EXCLUSION_ORDER.map((k, i) => `${EXCLUSION_LABELS[k]}${['80%', '10%', '5%', '3%', '2%'][i] ?? ''}`));
    expect(screen.getByText(EXCLUSION_EXPLAINED)).toBeInTheDocument();
    expect(screen.getByText(EXCLUSION_CAVEAT)).toBeInTheDocument();
  });

  it('a tabela traz os motivos de cada ano', () => {
    renderWithProviders(<ExtremesScreen data={{ state: SP, page: piratiningaPage }} />);
    const body = screen.getByRole('table').querySelector('tbody') as HTMLElement;
    expect(within(body).getAllByRole('row')).toHaveLength(9);
    expect(screen.queryByText(NO_YEARS_NOTE)).not.toBeInTheDocument();
  });

  it('sem motivos nos anos, a tabela só tem o ano corrente e ganha a nota', () => {
    const years = piratiningaPage.series.years.map((y) => ({ ...y, exclusions: null }));
    const page = { ...piratiningaPage, series: { ...piratiningaPage.series, years } };
    renderWithProviders(<ExtremesScreen data={{ state: SP, page }} />);
    const body = screen.getByRole('table').querySelector('tbody') as HTMLElement;
    expect(within(body).getAllByRole('row')).toHaveLength(1);
    expect(screen.getByText(NO_YEARS_NOTE)).toBeInTheDocument();
  });

  it('sem piores dias e sem motivos do ano corrente', () => {
    renderWithProviders(<ExtremesScreen data={{ state: SP, page: nullPage }} />);
    expect(screen.getByText('Não há registros suficientes para achar os piores dias.')).toBeInTheDocument();
    expect(screen.getByText('Ainda não há motivos declarados deste ano.')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Os 10 piores dias' })).not.toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
