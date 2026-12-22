import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { piratiningaPage, spSummary as SP } from '../../../test/fixtures-distributors.ts';
import { renderWithProviders } from '../../../test/render.tsx';
import { ModelScreen } from './ModelScreen.tsx';

describe('tela do modelo', () => {
  it('uma tabela por horizonte, com o resultado em texto e a cautela', () => {
    renderWithProviders(<ModelScreen data={{ state: SP, page: piratiningaPage }} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Como o modelo foi no teste final' })).toBeInTheDocument();
    expect(within(screen.getByRole('table', { name: 'Próxima semana' })).getAllByRole('row')).toHaveLength(5);
    const month = screen.getByRole('table', { name: 'Próximo mês' });
    const ece = within(month).getByRole('rowheader', { name: 'Calibração (ECE)' }).closest('tr') as HTMLElement;
    expect(within(ece).getAllByRole('cell').map((c) => c.textContent)).toEqual(['0,059', 'até 0,05', 'fora do critério']);
    expect(screen.getByText('Onde um critério ficou fora, leia a chance desta distribuidora com mais cautela.')).toBeInTheDocument();
  });
});
