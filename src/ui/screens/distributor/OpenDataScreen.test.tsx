import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { dfSummary, neoenergiaBrasiliaPage } from '../../../test/fixtures-df.ts';
import { piratiningaPage, spSummary as SP } from '../../../test/fixtures-distributors.ts';
import { renderWithProviders } from '../../../test/render.tsx';
import { OpenDataScreen } from './OpenDataScreen.tsx';

describe('tela dos dados abertos', () => {
  it('frescor, qualidade do último ano e acerto', () => {
    renderWithProviders(<OpenDataScreen data={{ state: SP, page: piratiningaPage }} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Quanto dá para confiar nos dados abertos' })).toBeInTheDocument();
    expect(screen.getByText('Os dados vão até 31/10/2026.')).toBeInTheDocument();
    expect(screen.getByText('O arquivo da ANEEL baixado em 14/12/2026 trazia dados até 31/10/2026: 44 dias de atraso.')).toBeInTheDocument();
    expect(screen.getByText('Em 2026, de cada 100 registros lidos, 14 eram quase repetidos e 4 não chegavam a um único circuito; ficaram 82.')).toBeInTheDocument();
    expect(screen.getByText('Em 2026, o município informado no registro bate com o do circuito em 92 de cada 100 registros.')).toBeInTheDocument();
  });

  it('uma linha por ano, de cada 100 lidos, com — onde falta o dado', () => {
    renderWithProviders(<OpenDataScreen data={{ state: SP, page: piratiningaPage }} />);
    const table = screen.getByRole('table', { name: 'Os registros de cada ano, de cada 100 lidos' });
    const rows = within(table.querySelector('tbody') as HTMLElement).getAllByRole('row');
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent(/^2024/);
    const first = within(table).getByRole('rowheader', { name: '2024' }).closest('tr') as HTMLElement;
    expect(within(first).getAllByRole('cell').map((c) => c.textContent)).toEqual(['900', '10', '3', '87', '—', '—']);
  });

  it('a coluna das interrupções curtas só aparece onde há duração mínima', () => {
    const { unmount } = renderWithProviders(<OpenDataScreen data={{ state: SP, page: piratiningaPage }} />);
    expect(screen.queryByRole('columnheader', { name: /Menos de 3 minutos/ })).not.toBeInTheDocument();
    unmount();
    renderWithProviders(<OpenDataScreen data={{ state: dfSummary, page: neoenergiaBrasiliaPage }} />);
    const table = screen.getByRole('table', { name: 'Os registros de cada ano, de cada 100 lidos' });
    expect(within(table).getByRole('columnheader', { name: /Menos de 3 minutos/ })).toBeInTheDocument();
    const row = within(table).getByRole('rowheader', { name: '2026' }).closest('tr') as HTMLElement;
    expect(within(row).getAllByRole('cell').map((c) => c.textContent)).toEqual(['1.000', '1', '12', '4', '83', '0', '0']);
  });

  it('causas sem grupo e códigos repetidos também vêm de cada 100 lidos', () => {
    renderWithProviders(<OpenDataScreen data={{ state: SP, page: piratiningaPage }} />);
    const table = screen.getByRole('table', { name: 'Os registros de cada ano, de cada 100 lidos' });
    const row = within(table).getByRole('rowheader', { name: '2025' }).closest('tr') as HTMLElement;
    expect(within(row).getAllByRole('cell').map((c) => c.textContent)).toEqual(['950', '11', '4', '86', 'menos de 1', '0']);
  });
});
