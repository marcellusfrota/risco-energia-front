import { slugify } from '../format/text.ts';
import { isDistributorScreenId, type DistributorScreenId } from './distributor/screens.ts';
import { isScreenId, type ScreenId } from './screens.ts';

/**
 * Endereços por hash, iguais aos da v1: `#busca`, `#m=<código>` e `#m=<código>&tela=<id>`.
 * Assim os links já compartilhados continuam valendo, em qualquer hospedagem estática.
 * As distribuidoras: `#d=<slug>&tela=<id>`, todas em `#distribuidoras` e as de um estado em `#distribuidoras=<sigla>`.
 * Quem está sem luz: `#sem-luz` (escolha) e `#sem-luz=<slug>` (guia de uma distribuidora).
 * Quanto tempo a luz demora para voltar: `#tempo-sem-luz` (escolha) e `#cidade=<código>` (uma cidade).
 * Relatório do município: `#relatorio-do-municipio` (escolha) e `#relatorio=<código>` (a folha de uma cidade).
 * Comparar cidades: `#comparar-cidades` (escolha) e `#comparar=<código>,<código>` (duas cidades).
 * Páginas fixas: `#direitos` (regras da ANEEL), `#calculadora-solar`, `#taxacao-do-sol`, `#mcp` (conector para assistentes), `#empresas`,
 * `#prefeituras`, `#prepare-seu-negocio`, `#sobre` (o projeto) e `#privacidade`.
 */
export type Route =
  | { readonly kind: 'home'; readonly focusSearch: boolean }
  | { readonly kind: 'place'; readonly code: string; readonly screen: ScreenId | null }
  | { readonly kind: 'distributor'; readonly slug: string; readonly screen: DistributorScreenId | null }
  | DistributorsRoute
  | { readonly kind: 'outage'; readonly slug: string | null }
  | DurationRoute
  | ReportRoute
  | CompareRoute
  | FixedPage;

/** As distribuidoras de um estado; sem ele, todas. */
export interface DistributorsRoute {
  readonly kind: 'distributors';
  readonly state: string | null;
}

/** Quanto tempo a luz demora para voltar: a escolha da cidade (sem código) ou o resultado de uma. */
export interface DurationRoute {
  readonly kind: 'duration';
  readonly code: string | null;
}

/** O relatório do município: a escolha da cidade (sem código) ou a folha de uma. */
export interface ReportRoute {
  readonly kind: 'report';
  readonly code: string | null;
}

/** Comparar cidades: a escolha (sem código, ou só com um) ou as duas cidades. */
export interface CompareRoute {
  readonly kind: 'compare';
  readonly first: string | null;
  readonly second: string | null;
}

/** Páginas sem parâmetro: direitos, as duas calculadoras, taxação do sol, conector, os dois públicos, projeto, política de privacidade e a de endereço que não existe. */
export interface FixedPage {
  readonly kind: 'rights' | 'solar' | 'business' | 'sunTax' | 'assistant' | 'companies' | 'cityHalls' | 'project' | 'privacy' | 'notFound';
}

export const SEARCH_HASH = '#busca';
export const RIGHTS_HASH = '#direitos';
export const DURATION_HASH = '#tempo-sem-luz';
export const SOLAR_HASH = '#calculadora-solar';
export const SUN_TAX_HASH = '#taxacao-do-sol';
export const ASSISTANT_HASH = '#mcp';
export const BUSINESS_HASH = '#prepare-seu-negocio';
export const REPORT_HASH = '#relatorio-do-municipio';
export const COMPARE_HASH = '#comparar-cidades';
export const COMPANIES_HASH = '#empresas';
export const CITY_HALLS_HASH = '#prefeituras';
export const PROJECT_HASH = '#sobre';
export const PRIVACY_HASH = '#privacidade';
/** Marca (`data-pagina`) da página servida no lugar de um endereço que não existe. */
export const NOT_FOUND_PAGE = 'nao-encontrada';

/** O que um nome sozinho no endereço abre: uma página fixa ou a escolha de uma ferramenta. */
type NamedPage = FixedPage | DurationRoute | ReportRoute | CompareRoute;

const NAMED_PAGES: ReadonlyMap<string | undefined, NamedPage> = new Map<string | undefined, NamedPage>([
  ['direitos', { kind: 'rights' }],
  [SOLAR_HASH.slice(1), { kind: 'solar' }],
  [SUN_TAX_HASH.slice(1), { kind: 'sunTax' }],
  ['mcp', { kind: 'assistant' }],
  ['empresas', { kind: 'companies' }],
  ['prefeituras', { kind: 'cityHalls' }],
  [BUSINESS_HASH.slice(1), { kind: 'business' }],
  ['sobre', { kind: 'project' }],
  ['privacidade', { kind: 'privacy' }],
  [DURATION_HASH.slice(1), { kind: 'duration', code: null }],
  [REPORT_HASH.slice(1), { kind: 'report', code: null }],
  [COMPARE_HASH.slice(1), { kind: 'compare', first: null, second: null }],
  [NOT_FOUND_PAGE, { kind: 'notFound' }],
]);

/** Página pelo nome no endereço (`direitos`, `mcp`, `privacidade`…), que é também o valor de `data-pagina`. */
export function namedPage(name: string | undefined): NamedPage | null {
  return NAMED_PAGES.get(name) ?? null;
}

/** A página estática em que o site abriu (`data-lugar`, `data-distribuidora`, `data-distribuidoras`, `data-sem-luz` ou `data-pagina`). */
export type PageAnchor =
  | { readonly kind: 'place'; readonly code: string }
  | { readonly kind: 'distributor'; readonly slug: string }
  | DistributorsRoute
  | { readonly kind: 'outage'; readonly slug: string | null }
  | DurationRoute
  | ReportRoute
  | CompareRoute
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
    case 'duration':
    case 'report':
      return { kind: anchor.kind, code: anchor.code };
    case 'compare':
      return { kind: 'compare', first: anchor.first, second: anchor.second };
    case 'rights':
    case 'solar':
    case 'sunTax':
    case 'assistant':
    case 'companies':
    case 'cityHalls':
    case 'business':
    case 'project':
    case 'privacy':
    case 'notFound':
      return { kind: anchor.kind };
  }
}

/** `2312908,2304400`: as duas cidades; um lado vazio fica para a pessoa escolher. */
function compareRoute(pair: string): CompareRoute {
  const [first = '', second = ''] = pair.split(',');
  return { kind: 'compare', first: first === '' ? null : first, second: second === '' ? null : second };
}

/**
 * Lê o hash. Na página estática (`anchor`), um hash vazio ou só com a tela abre essa página;
 * `#busca`, `#inicio`, `#m=`, `#d=`, `#distribuidoras`, `#sem-luz`, `#cidade=`, `#relatorio=`, `#comparar=` e as páginas com nome
 * valem como em qualquer página.
 */
export function parseHash(hash: string, anchor: PageAnchor | null = null): Route {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const screen = params.get('tela');
  const code = params.get('m');
  if (code) return { kind: 'place', code, screen: isScreenId(screen) ? screen : null };
  const slug = params.get('d');
  if (slug) return { kind: 'distributor', slug, screen: isDistributorScreenId(screen) ? screen : null };
  const state = params.get('distribuidoras');
  if (state !== null) return { kind: 'distributors', state: state === '' ? null : state };
  const outage = params.get('sem-luz');
  if (outage !== null) return { kind: 'outage', slug: outage === '' ? null : outage };
  const city = params.get('cidade');
  if (city !== null) return { kind: 'duration', code: city === '' ? null : city };
  const report = params.get('relatorio');
  if (report !== null) return { kind: 'report', code: report === '' ? null : report };
  const pair = params.get('comparar');
  if (pair !== null) return compareRoute(pair);
  const named = namedPage([...params.keys()][0]);
  if (named !== null) return named;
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
  // Sobram as páginas fixas e as ferramentas de uma página só para todas as cidades: basta o tipo.
  return route.kind === anchor.kind;
}

/** A rota é a própria página da âncora, sem tela nem cidade escolhida? Aí o caminho já diz tudo, e o `#` sobra. */
export function isAnchorPage(route: Route, anchor: PageAnchor | null): boolean {
  if (!isSamePage(route, anchor)) return false;
  if ('screen' in route) return route.screen === null;
  if (route.kind === 'compare') return route.first === null && route.second === null;
  return !('code' in route) || route.code === null;
}

/** Endereço da página estática de uma cidade (`/cidade/juazeiro-do-norte`). */
export function placePath(name: string): string {
  return `/cidade/${slugify(name)}`;
}

/** Endereço da página estática de um estado (`/estado/sao-paulo`): o prefixo separa o estado da capital. */
export function statePath(name: string): string {
  return `/estado/${slugify(name)}`;
}

/** `#relatorio=2304400`: a folha de uma cidade. */
export function reportHash(code: string): string {
  return `#relatorio=${encodeURIComponent(code)}`;
}

/** `#comparar=2312908,2304400`: duas cidades lado a lado. */
export function compareHash(first: string, second: string): string {
  return `#comparar=${encodeURIComponent(first)},${encodeURIComponent(second)}`;
}

export function placeHash(code: string, screen?: ScreenId | null): string {
  return `#m=${encodeURIComponent(code)}${screen ? `&tela=${screen}` : ''}`;
}
