import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BAND_RULE } from '../../../domain/rules/distributor/cities.ts';
import { piratiningaPage, spSummary as SP } from '../../../test/fixtures-distributors.ts';
import { renderWithProviders } from '../../../test/render.tsx';
import { DistributorCitiesScreen } from './DistributorCitiesScreen.tsx';

const CAPTION = 'As 3 cidades com ficha atendidas pela CPFL Piratininga';

function rowOf(name: string): HTMLElement {
  const table = screen.getByRole('table', { name: CAPTION });
  return within(table).getByRole('link', { name }).closest('tr') as HTMLElement;
}

describe('tela das cidades da distribuidora', () => {
  it('ordem alfabética, sem ranking', () => {
    renderWithProviders(<DistributorCitiesScreen data={{ state: SP, page: piratiningaPage }} />);
    expect(screen.getByRole('heading', { level: 2, name: 'As cidades da CPFL Piratininga' })).toBeInTheDocument();
    const table = screen.getByRole('table', { name: CAPTION });
    const body = table.querySelector('tbody') as HTMLElement;
    expect(within(body).getAllByRole('row').map((r) => r.querySelector('a')?.textContent)).toEqual(['Águas de Lindóia', 'Amparo', 'Boituva']);
    expect(within(table).getByRole('columnheader', { name: /Cidade/ })).toHaveAttribute('aria-sort', 'ascending');
  });

  it('linha oculta mostra o nome e travessões', () => {
    renderWithProviders(<DistributorCitiesScreen data={{ state: SP, page: piratiningaPage }} />);
    const cells = within(rowOf('Boituva')).getAllByRole('cell').map((c) => c.textContent);
    expect(cells.slice(0, 3)).toEqual(['—', '—', '—']);
    expect(screen.getByText('Cidades com poucos consumidores desta distribuidora aparecem sem números (—).')).toBeInTheDocument();
  });

  it('cidade dividida marcada e faixa em texto', () => {
    renderWithProviders(<DistributorCitiesScreen data={{ state: SP, page: piratiningaPage }} />);
    const cells = within(rowOf('Águas de Lindóia')).getAllByRole('cell').map((c) => c.textContent);
    expect(cells).toEqual(['3,4', '1,40', 'acima da média', 'sim']);
  });

  it('as sem ficha à parte, com o motivo', () => {
    renderWithProviders(<DistributorCitiesScreen data={{ state: SP, page: piratiningaPage }} />);
    const table = screen.getByRole('table', { name: 'A cidade sem ficha própria' });
    expect(within(table).getByRole('link', { name: 'Indaiatuba' })).toBeInTheDocument();
    expect(within(table).getByText('dados incompletos')).toBeInTheDocument();
  });

  it('a regra das faixas e a média aparecem', () => {
    renderWithProviders(<DistributorCitiesScreen data={{ state: SP, page: piratiningaPage }} />);
    expect(screen.getByText(BAND_RULE)).toBeInTheDocument();
    expect(screen.getByText('A média da CPFL Piratininga foi de 2,4 horas sem energia por consumidor, de janeiro a outubro de 2026.')).toBeInTheDocument();
  });
});
