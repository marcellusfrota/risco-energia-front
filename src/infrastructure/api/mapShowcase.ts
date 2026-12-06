import type { Showcase } from '../../domain/models/showcase.ts';
import type { ShowcaseDto } from './dto.ts';

/** Os links vão para `href`: só https passa (a API já valida; aqui é a segunda barreira). */
const isSafeLink = (url: string | null): url is string => url?.startsWith('https://') ?? false;

/** `photoPath` é relativo à API: junta com o endereço dela. */
export function mapShowcase(dto: ShowcaseDto, apiUrl: string): Showcase {
  return {
    products: dto.products
      .filter((p) => isSafeLink(p.url))
      .map((p) => ({ title: p.title, store: p.store, url: p.url, photoUrl: `${apiUrl}${p.photoPath}` })),
    advertiserFormUrl: isSafeLink(dto.advertiserFormUrl) ? dto.advertiserFormUrl : null,
  };
}
