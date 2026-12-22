import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { piratiningaPage } from '../../test/fixtures-distributors.ts';
import { CriteriaTable } from './CriteriaTable.tsx';

describe('tabela dos critérios do modelo', () => {
  it('nome, limite e resultado quebram linha para a tabela caber na coluna; o valor fica numa linha só', () => {
    render(<CriteriaTable caption="Próxima semana" criteria={piratiningaPage.model.week} />);
    const name = screen.getByRole('rowheader', { name: 'Ganho sobre a referência (Brier skill)' });
    const row = name.closest('tr') as HTMLElement;
    const [value, limit, result] = within(row).getAllByRole('cell');
    expect(name).toHaveClass('whitespace-normal');
    expect(value).not.toHaveClass('whitespace-normal');
    expect(limit).toHaveClass('whitespace-normal');
    expect(result).toHaveClass('whitespace-normal');
  });

  it('no celular, letra e espaçamento compactos, como na tabela dos mecanismos, para o resultado caber', () => {
    render(<CriteriaTable caption="Próxima semana" criteria={piratiningaPage.model.week} />);
    expect(screen.getByRole('table', { name: 'Próxima semana' })).toHaveClass('max-sm:text-note', 'max-sm:[&_td]:px-[0.6rem]', 'max-sm:[&_th]:px-[0.6rem]');
  });
});
