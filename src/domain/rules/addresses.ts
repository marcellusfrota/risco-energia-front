import { isScreenId, type ScreenId } from './screens.ts';

/**
 * Endereços por hash, iguais aos da v1: `#busca`, `#m=<código>` e `#m=<código>&tela=<id>`.
 * Assim os links já compartilhados continuam valendo, em qualquer hospedagem estática.
 */
export type Route =
  | { readonly kind: 'home'; readonly focusSearch: boolean }
  | { readonly kind: 'place'; readonly code: string; readonly screen: ScreenId | null };

export function parseHash(hash: string): Route {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const code = params.get('m');
  if (!code) return { kind: 'home', focusSearch: params.has('busca') };
  const screen = params.get('tela');
  return { kind: 'place', code, screen: isScreenId(screen) ? screen : null };
}

export function placeHash(code: string, screen?: ScreenId | null): string {
  return `#m=${encodeURIComponent(code)}${screen ? `&tela=${screen}` : ''}`;
}
