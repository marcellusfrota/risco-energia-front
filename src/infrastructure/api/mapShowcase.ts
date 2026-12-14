import type { Showcase } from '../../domain/models/showcase.ts';
import type { ShowcaseDto } from './dto.ts';

/** Os links vão para `href`: só https passa (a API já valida; aqui é a segunda barreira). */
const isSafeLink = (url: string | null): url is string => url?.startsWith('https://') ?? false;

/**
 * `photoPath` é relativo à API: junta com o endereço dela. Só ficam as categorias com algum
 * produto que passou no filtro dos links.
 */
export function mapShowcase(dto: ShowcaseDto, apiUrl: string): Showcase {
  const products = dto.products
    .filter((p) => isSafeLink(p.url))
    .map((p) => ({
      title: p.title,
      store: p.store,
      url: p.url,
      photoUrl: `${apiUrl}${p.photoPath}`,
      category: p.category ?? '',
    }));
  const used = new Set(products.map((p) => p.category));
  return {
    products,
    categories: (dto.categories ?? [])
      .filter((c) => used.has(c.slug))
      .map((c) => ({ slug: c.slug, label: c.label })),
    advertiserFormUrl: isSafeLink(dto.advertiserFormUrl) ? dto.advertiserFormUrl : null,
  };
}
