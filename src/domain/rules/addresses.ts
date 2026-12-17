import { slugify } from '../format/text.ts';
import { isScreenId, type ScreenId } from './screens.ts';

/**
 * Endereços por hash, iguais aos da v1: `#busca`, `#m=<código>` e `#m=<código>&tela=<id>`.
 * Assim os links já compartilhados continuam valendo, em qualquer hospedagem estática.
 */
export type Route =
  | { readonly kind: 'home'; readonly focusSearch: boolean }
  | { readonly kind: 'place'; readonly code: string; readonly screen: ScreenId | null };

/**
 * Lê o hash. Na página estática de um lugar (`pageCode`, do `data-lugar`), um hash vazio ou só
 * com a tela abre esse lugar; `#busca`, `#inicio` e `#m=` valem como em qualquer página.
 */
export function parseHash(hash: string, pageCode: string | null = null): Route {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const screenParam = params.get('tela');
  const screen = isScreenId(screenParam) ? screenParam : null;
  const code = params.get('m');
  if (code) return { kind: 'place', code, screen };
  if (pageCode && [...params.keys()].every((key) => key === 'tela')) return { kind: 'place', code: pageCode, screen };
  return { kind: 'home', focusSearch: params.has('busca') };
}

/** Endereço da página estática de uma cidade (`/cidade/juazeiro-do-norte`). */
export function placePath(name: string): string {
  return `/cidade/${slugify(name)}`;
}

/** Endereço da página estática de um estado (`/estado/sao-paulo`): o prefixo separa o estado da capital. */
export function statePath(name: string): string {
  return `/estado/${slugify(name)}`;
}

export function placeHash(code: string, screen?: ScreenId | null): string {
  return `#m=${encodeURIComponent(code)}${screen ? `&tela=${screen}` : ''}`;
}
