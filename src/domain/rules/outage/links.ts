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

/** Links das páginas de cidade e de distribuidora: um por distribuidora com guia; sem nenhuma, a página de escolha. */
export function outageLinks(codes: readonly string[]): OutageLink[] {
  const guides = codes.flatMap((code) => guideByCode(code) ?? []);
  if (guides.length === 0) return [{ href: outageHash(), text: 'Está sem luz? Veja como avisar a distribuidora' }];
  return guides.map((g) => ({ href: outageHash(g.code), text: `Está sem luz? Veja como avisar a ${g.name}` }));
}
