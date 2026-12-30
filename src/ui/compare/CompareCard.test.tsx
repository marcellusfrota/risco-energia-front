import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { compareCities } from '../../domain/rules/compare/comparison.ts';
import type { CitySide } from '../../domain/rules/compare/side.ts';
import { fortalezaSide, saoPauloSide, sobralSide, withCity } from '../../test/fixtures-compare.ts';
import { CompareCard } from './CompareCard.tsx';

function show(first: CitySide, second: CitySide) {
  const comparison = compareCities(first, second);
  if (comparison === null) throw new Error('Sem comparação.');
  return render(<CompareCard comparison={comparison} codes={[first.city.code, second.city.code]} />);
}

const cellsOf = (table: HTMLElement) =>
  within(table).getAllByRole('row').map((row) => Array.from(row.children, (cell) => cell.textContent));

describe('as duas cidades na tela', () => {
  it('o veredito, as barras com o número escrito e a tabela, com os nomes uma vez só', () => {
    show(sobralSide, fortalezaSide);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Fortaleza ficou menos tempo sem luz que Sobral');
    const bars = screen.getByRole('list', { name: 'Horas sem luz por consumidor' });
    expect(screen.getByText('De novembro de 2025 a outubro de 2026.')).toBeInTheDocument();
    expect(within(bars).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Sobral8,9 horas', 'Fortaleza4,9 horas']);
    expect(cellsOf(screen.getByRole('table', { name: 'As duas cidades, lado a lado' }))).toEqual([
      ['O que se compara', 'Sobral', 'Fortaleza'],
      ['Quantas vezes faltou luz', '6,5', '3,6'],
      ['9 de cada 10 quedas voltaram em', 'até 3h17', 'até 3h44'],
      ['8 de cada 10 consumidores ficaram sem luz', 'entre 4,2 e 13,7 horas', 'entre 2,2 e 7,8 horas'],
      ['De onde veio a falta de luz', '', ''],
      ['Problemas na própria rede', '53%', '50%'],
      ['Natureza', '34%', '31%'],
      ['Ações de terceiros', '9%', '15%'],
      ['Outras causas', '5%', '4%'],
      ['Página da cidade', 'Ver cidade: Sobral', 'Ver cidade: Fortaleza'],
    ]);
    expect(screen.getByRole('heading', { level: 3, name: 'De onde veio a falta de luz' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'Quantas vezes faltou luz' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'até 3h44' })).toBeInTheDocument();
  });

  it('cada cidade tem a cor dela do nome ao botão, e o assunto da linha fica fora das duas', () => {
    show(sobralSide, fortalezaSide);
    const rows = screen.getAllByRole('row');
    expect(rows).toHaveLength(10);
    for (const row of rows) {
      const [subject, first, second] = Array.from(row.children);
      expect(subject?.className).not.toContain('bg-column');
      expect(first).toHaveClass('bg-column-1');
      expect(second).toHaveClass('bg-column-2');
    }
  });

  it('ao rolar, os nomes ficam presos embaixo do cabeçalho do site; o botão não para escondido atrás deles', () => {
    show(sobralSide, fortalezaSide);
    const [head, , , foot] = screen.getAllByRole('rowgroup');
    expect(head).toHaveClass('sticky', 'top-(--bar-height)');
    expect(foot).toHaveClass('[&_a]:scroll-mt-28');
  });

  it('na caixa estreita, o canto sem texto sai da grade: cada nome fica em cima da coluna da cidade', () => {
    show(sobralSide, fortalezaSide);
    expect(screen.getByRole('columnheader', { name: 'O que se compara' })).toHaveClass('absolute', '@min-[30rem]:static');
  });

  it('na última linha da tabela, um botão em cada coluna; depois, o lugar dentro da cidade e a outra ferramenta', () => {
    show(sobralSide, fortalezaSide);
    expect(screen.getByText(/antes de fechar negócio, pergunte aos vizinhos/)).toBeInTheDocument();
    expect(screen.getAllByRole('link').map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Ver cidade: Sobral', '#m=2312908'], ['Ver cidade: Fortaleza', '#m=2304400'], ['Prepare seu negócio', '#prepare-seu-negocio'],
    ]);
  });

  it('o nome comprido não entra no texto à vista do botão, que é igual nas duas colunas', () => {
    show(withCity(sobralSide, { name: 'São Gonçalo do Amarante' }), fortalezaSide);
    const buttons = [screen.getByRole('link', { name: 'Ver cidade: São Gonçalo do Amarante' }), screen.getByRole('link', { name: 'Ver cidade: Fortaleza' })];
    expect(buttons.map((a) => within(a).getByText(/^:/))).toHaveLength(2);
    for (const a of buttons) expect(within(a).getByText(/^:/)).toHaveClass('sr-only');
  });

  it('estados diferentes: explica os meses; sem nenhuma linha para mostrar, ficam os nomes e os botões', () => {
    const none = { duration: null } as const;
    show(withCity(fortalezaSide, none), withCity(saoPauloSide, { ...none, causeShares: [0, 0, 0, 0] }));
    expect(screen.getByText(/, sem setembro\. Aqui entram só os meses que as duas cidades têm\.$/)).toBeInTheDocument();
    expect(cellsOf(screen.getByRole('table'))).toEqual([
      ['O que se compara', 'Fortaleza', 'São Paulo'], ['Página da cidade', 'Ver cidade: Fortaleza', 'Ver cidade: São Paulo'],
    ]);
  });
});
