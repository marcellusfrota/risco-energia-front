import { describe, expect, it } from 'vitest';
import { showcase } from '../../test/fixtures.ts';
import { activeCategory, filterAnnouncement, productsIn } from './showcase.ts';

describe('filtro da vitrine', () => {
  it('null mostra todos; uma categoria mostra só os dela', () => {
    expect(productsIn(showcase.products, null)).toHaveLength(3);
    expect(productsIn(showcase.products, 'energia-solar').map((p) => p.title)).toEqual(['Painel solar 550 W']);
  });

  it('categoria que não está na lista volta para "Todos"', () => {
    expect(activeCategory(showcase.categories, 'energia-solar')).toBe('energia-solar');
    expect(activeCategory(showcase.categories, 'climatizacao')).toBeNull();
    expect(activeCategory(showcase.categories, null)).toBeNull();
  });

  it('aviso no singular e no plural', () => {
    expect(filterAnnouncement('Energia solar', 1)).toBe('Energia solar: 1 produto.');
    expect(filterAnnouncement('Todos', 3)).toBe('Todos: 3 produtos.');
  });
});
