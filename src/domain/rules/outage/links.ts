import { distributorSlug } from '../distributor/addresses.ts';

/** `#sem-luz` (escolha) ou `#sem-luz=enel-ce` (guia de uma distribuidora). */
export function outageHash(code?: string): string {
  return code === undefined ? '#sem-luz' : `#sem-luz=${distributorSlug(code)}`;
}

/** Páginas estáticas: `/sem-luz` e `/sem-luz/enel-ce`. */
export function outagePath(code?: string): string {
  return code === undefined ? '/sem-luz' : `/sem-luz/${distributorSlug(code)}`;
}
