import { slugify } from '../format/text.ts';
import { isDistributorScreenId, type DistributorScreenId } from './distributor/screens.ts';
import { isScreenId, type ScreenId } from './screens.ts';

/**
 * Endereços por hash, iguais aos da v1: `#busca`, `#m=<código>` e `#m=<código>&tela=<id>`.
 * Assim os links já compartilhados continuam valendo, em qualquer hospedagem estática.
 * As distribuidoras: `#d=<slug>&tela=<id>` e a listagem de um estado, `#distribuidoras=<sigla>`.
 * Quem está sem luz: `#sem-luz` (escolha) e `#sem-luz=<slug>` (guia de uma distribuidora).
 * Páginas fixas: `#direitos` (regras da ANEEL), `#mcp` (conector para assistentes) e `#privacidade`.
 */
export type Route =
  | { readonly kind: 'home'; readonly focusSearch: boolean }
  | { readonly kind: 'place'; readonly code: string; readonly screen: ScreenId | null }
  | { readonly kind: 'distributor'; readonly slug: string; readonly screen: DistributorScreenId | null }
  | { readonly kind: 'distributors'; readonly state: string }
  | { readonly kind: 'outage'; readonly slug: string | null }
  | FixedPage;

/** Páginas sem parâmetro: direitos, conector, política de privacidade e a de endereço que não existe. */
export interface FixedPage {
  readonly kind: 'rights' | 'assistant' | 'privacy' | 'notFound';
}

export const SEARCH_HASH = '#busca';
export const RIGHTS_HASH = '#direitos';
export const ASSISTANT_HASH = '#mcp';
export const PRIVACY_HASH = '#privacidade';
/** Marca (`data-pagina`) da página servida no lugar de um endereço que não existe. */
export const NOT_FOUND_PAGE = 'nao-encontrada';

const FIXED_PAGES: ReadonlyMap<string | undefined, FixedPage['kind']> = new Map([
  ['direitos', 'rights'],
  ['mcp', 'assistant'],
  ['privacidade', 'privacy'],
  [NOT_FOUND_PAGE, 'notFound'],
]);

/** Página fixa pelo nome no endereço (`direitos`, `mcp`, `privacidade`), que é também o valor de `data-pagina`. */
export function fixedPage(name: string | undefined): FixedPage | null {
  const kind = FIXED_PAGES.get(name);
  return kind === undefined ? null : { kind };
}

/** A página estática em que o site abriu (`data-lugar`, `data-distribuidora`, `data-distribuidoras`, `data-sem-luz` ou `data-pagina`). */
export type PageAnchor =
  | { readonly kind: 'place'; readonly code: string }
  | { readonly kind: 'distributor'; readonly slug: string }
  | { readonly kind: 'distributors'; readonly state: string }
  | { readonly kind: 'outage'; readonly slug: string | null }
  | FixedPage;

/** Abre a página da âncora, com a tela validada pelo tipo dela. */
function anchorRoute(anchor: PageAnchor, screen: string | null): Route {
  switch (anchor.kind) {
    case 'place':
      return { kind: 'place', code: anchor.code, screen: isScreenId(screen) ? screen : null };
    case 'distributor':
      return { kind: 'distributor', slug: anchor.slug, screen: isDistributorScreenId(screen) ? screen : null };
    case 'distributors':
      return { kind: 'distributors', state: anchor.state };
    case 'outage':
      return { kind: 'outage', slug: anchor.slug };
    case 'rights':
    case 'assistant':
    case 'privacy':
    case 'notFound':
      return { kind: anchor.kind };
  }
}

/**
 * Lê o hash. Na página estática (`anchor`), um hash vazio ou só com a tela abre essa página;
 * `#busca`, `#inicio`, `#m=`, `#d=`, `#distribuidoras=`, `#sem-luz` e as páginas fixas valem como em qualquer página.
 */
export function parseHash(hash: string, anchor: PageAnchor | null = null): Route {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const screen = params.get('tela');
  const code = params.get('m');
  if (code) return { kind: 'place', code, screen: isScreenId(screen) ? screen : null };
  const slug = params.get('d');
  if (slug) return { kind: 'distributor', slug, screen: isDistributorScreenId(screen) ? screen : null };
  const state = params.get('distribuidoras');
  if (state) return { kind: 'distributors', state };
  const outage = params.get('sem-luz');
  if (outage !== null) return { kind: 'outage', slug: outage === '' ? null : outage };
  const fixed = fixedPage([...params.keys()][0]);
  if (fixed !== null) return fixed;
  if (anchor && [...params.keys()].every((key) => key === 'tela')) return anchorRoute(anchor, screen);
  return { kind: 'home', focusSearch: params.has('busca') };
}

/** A rota mostra a página da âncora? (Trocar só de tela não sai dela.) */
export function isSamePage(route: Route, anchor: PageAnchor | null): boolean {
  if (anchor === null) return false;
  if (route.kind === 'place' && anchor.kind === 'place') return route.code === anchor.code;
  if (route.kind === 'distributor' && anchor.kind === 'distributor') return route.slug === anchor.slug;
  if (route.kind === 'distributors' && anchor.kind === 'distributors') return route.state === anchor.state;
  if (route.kind === 'outage' && anchor.kind === 'outage') return route.slug === anchor.slug;
  // Sobram as páginas fixas, que não têm parâmetro: basta o tipo.
  return route.kind === anchor.kind;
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
