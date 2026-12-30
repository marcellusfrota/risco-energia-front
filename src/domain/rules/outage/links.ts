import { distributorSlug } from '../distributor/addresses.ts';
import { guideByCode } from './guides/index.ts';

/** `#sem-luz` (escolha) ou `#sem-luz=enel-ce` (guia de uma distribuidora). */
export function outageHash(code?: string): string {
  return code === undefined ? '#sem-luz' : `#sem-luz=${distributorSlug(code)}`;
}

/** Páginas estáticas: `/sem-luz` e `/sem-luz/enel-ce`. */
export function outagePath(code?: string): string {
  return code === undefined ? '/sem-luz' : `/sem-luz/${distributorSlug(code)}`;
}

export interface OutageLink {
  readonly href: string;
  readonly text: string;
}

/** "Veja como avisar a …": um link por distribuidora com guia; sem nenhuma, a página de escolha. */
export function warnLinks(codes: readonly string[]): OutageLink[] {
  const guides = codes.flatMap((code) => guideByCode(code) ?? []);
  if (guides.length === 0) return [{ href: outageHash(), text: 'Veja como avisar a distribuidora' }];
  return guides.map((g) => ({ href: outageHash(g.code), text: `Veja como avisar a ${g.name}` }));
}

/** "Avisar a …": o mesmo destino, para quem já disse que está sem luz. */
export function noticeLinks(codes: readonly string[]): OutageLink[] {
  return warnLinks(codes).map(({ href, text }) => ({ href, text: text.replace('Veja como avisar', 'Avisar') }));
}

/** Os mesmos links nas páginas de cidade e de distribuidora, onde a pergunta vem junto. */
export function outageLinks(codes: readonly string[]): OutageLink[] {
  return warnLinks(codes).map(({ href, text }) => ({ href, text: `Está sem luz? ${text}` }));
}
