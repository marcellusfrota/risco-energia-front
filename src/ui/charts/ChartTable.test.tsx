import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChartTable } from './ChartTable.tsx';

describe('tabela equivalente ao gráfico', () => {
  it('a tabela larga rola dentro da própria área, que recebe o foco do teclado', () => {
    render(
      <ChartTable label="Horas por ano">
        <table><tbody><tr><td>1</td></tr></tbody></table>
      </ChartTable>,
    );
    const area = screen.getByRole('region', { name: 'Horas por ano' });
    expect(area).toHaveClass('overflow-x-auto');
    expect(area).toHaveAttribute('tabindex', '0');
    expect(area).toContainElement(screen.getByRole('table'));
  });

  it('a área da tabela não alarga o gráfico nem a página: a largura da tabela não conta para quem a contém', () => {
    render(
      <ChartTable label="Horas por ano">
        <table><tbody><tr><td>1</td></tr></tbody></table>
      </ChartTable>,
    );
    expect(screen.getByRole('region', { name: 'Horas por ano' })).toHaveClass('contain-inline-size');
  });
});
