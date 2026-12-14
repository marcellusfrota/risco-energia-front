import type { Product, ProductCategory } from '../models/showcase.ts';

/** A categoria escolhida, se ainda está na lista; senão, `null` ("Todos"). */
export function activeCategory(categories: readonly ProductCategory[], selected: string | null): string | null {
  return categories.some((c) => c.slug === selected) ? selected : null;
}

/** Os produtos da categoria; `null` mostra todos. */
export function productsIn(products: readonly Product[], category: string | null): readonly Product[] {
  return category === null ? products : products.filter((p) => p.category === category);
}

/** Aviso ao leitor de tela depois de trocar o filtro. */
export function filterAnnouncement(label: string, count: number): string {
  return `${label}: ${count} ${count === 1 ? 'produto' : 'produtos'}.`;
}
