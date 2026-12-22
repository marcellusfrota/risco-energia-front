import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SERIES_CAVEAT } from '../../../domain/rules/distributor/series.ts';
import { nullPage, piratiningaPage, spSummary as SP } from '../../../test/fixtures-distributors.ts';
import { renderWithProviders } from '../../../test/render.tsx';
import { YearsScreen } from './YearsScreen.tsx';

function chart() {
  return screen.getByRole('group', { name: 'Horas sem energia por consumidor em cada ano' });
}

describe('tela dos anos', () => {
  it('destaca 2026 ao lado dos mesmos meses de 2025', () => {
    renderWithProviders(<YearsScreen data={{ state: SP, page: piratiningaPage }} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Como o serviço mudou desde 2018' })).toBeInTheDocument();
    expect(screen.getByText('2,6')).toBeInTheDocument();
    expect(screen.getByText('De janeiro a outubro de 2026, sem setembro, cada consumidor ficou em média 2,6 horas sem energia, em 1,4 interrupções.')).toBeInTheDocument();
    expect(screen.getByText('Nos mesmos meses de 2025, foram 2,3 horas, em 1,2 interrupções.')).toBeInTheDocument();
  });

  it('uma barra por ano, com a tabela equivalente', () => {
    renderWithProviders(<YearsScreen data={{ state: SP, page: piratiningaPage }} />);
    const bars = within(chart()).getAllByRole('img');
    expect(bars).toHaveLength(8);
    bars.forEach((bar, i) => { expect(bar.getAttribute('aria-label')?.startsWith(`${String(2018 + i)}: `)).toBe(true); });
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(9);
  });

  it('ano com mês sem dado aparece marcado, não só pela cor', () => {
    renderWithProviders(<YearsScreen data={{ state: SP, page: piratiningaPage }} />);
    expect(within(chart()).getByRole('img', { name: /^2022: / })).toHaveAccessibleName('2022: 2,8 horas por consumidor, com mês sem dado');
    const row = within(screen.getByRole('table')).getByRole('rowheader', { name: '2022' }).closest('tr') as HTMLElement;
    expect(within(row).getAllByRole('cell').at(-1)).toHaveTextContent('junho');
    expect(screen.getByText('* Ano com mês sem dado: o mês que falta não entra na conta, e nada é estimado no lugar.')).toBeInTheDocument();
  });

  it('a ressalva do denominador aparece na tela', () => {
    renderWithProviders(<YearsScreen data={{ state: SP, page: piratiningaPage }} />);
    expect(screen.getByText(SERIES_CAVEAT)).toBeInTheDocument();
  });

  it('sem anos publicados, a frase de falta de dado e nenhum gráfico', () => {
    renderWithProviders(<YearsScreen data={{ state: SP, page: nullPage }} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Ainda não há anos publicados para mostrar' })).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
