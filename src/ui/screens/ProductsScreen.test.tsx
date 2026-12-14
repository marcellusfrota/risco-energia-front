import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { showcase } from '../../test/fixtures.ts';
import { renderWithProviders } from '../../test/render.tsx';
import { ProductsScreen } from './ProductsScreen.tsx';

const shownTitles = () =>
  within(screen.getByRole('list', { name: 'Produtos' }))
    .getAllByRole('heading', { level: 3 })
    .map((h) => h.textContent);

describe('aba Produtos com filtro por categoria', () => {
  it('começa em "Todos" e filtra pela etiqueta, com aviso ao leitor de tela', async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductsScreen products={showcase.products} categories={showcase.categories} />);
    const filter = screen.getByRole('group', { name: 'Filtrar produtos por categoria' });
    const all = within(filter).getByRole('button', { name: 'Todos' });
    const solar = within(filter).getByRole('button', { name: 'Energia solar' });
    expect(all).toHaveAttribute('aria-pressed', 'true');
    expect(solar).toHaveAttribute('aria-controls', 'vitrine-lista');
    expect(shownTitles()).toHaveLength(3);

    await user.click(solar);
    expect(solar).toHaveAttribute('aria-pressed', 'true');
    expect(all).toHaveAttribute('aria-pressed', 'false');
    expect(shownTitles()).toEqual(['Painel solar 550 W']);
    expect(screen.getByRole('status')).toHaveTextContent('Energia solar: 1 produto.');

    await user.click(all);
    expect(shownTitles()).toHaveLength(3);
  });

  it('com uma categoria só, sem filtro', () => {
    const one = showcase.categories.slice(0, 1);
    const products = showcase.products.filter((p) => p.category === one[0]?.slug);
    renderWithProviders(<ProductsScreen products={products} categories={one} />);
    expect(screen.queryByRole('group', { name: 'Filtrar produtos por categoria' })).not.toBeInTheDocument();
    expect(shownTitles()).toHaveLength(2);
  });
});
