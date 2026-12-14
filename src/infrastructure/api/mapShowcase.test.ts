import { describe, expect, it } from 'vitest';
import { mapShowcase } from './mapShowcase.ts';

describe('vitrine da API anterior aos filtros', () => {
  it('sem categorias: produto sem categoria e lista vazia (o filtro não aparece)', () => {
    const showcase = mapShowcase(
      {
        products: [{ title: 'Nobreak', store: 'Loja', url: 'https://loja.example/a', photoPath: '/v1/showcase/photos/a.webp' }],
        advertiserFormUrl: null,
      },
      'http://api.example',
    );
    expect(showcase.products[0]?.category).toBe('');
    expect(showcase.categories).toEqual([]);
  });
});
