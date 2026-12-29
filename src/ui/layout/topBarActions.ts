import { SEARCH_HASH } from '../../domain/rules/addresses.ts';
import type { TopBarAction } from './TopBar.tsx';

/** Botão da barra nas páginas sem cidade: volta ao início. */
export const GO_HOME: TopBarAction = { href: '#inicio', text: 'Página inicial', icon: 'lampada' };

/** Nas páginas com a busca de cidade própria: volta a ela. */
export function changeCity(href: string): TopBarAction {
  return { href, text: 'Trocar cidade', icon: 'trocar' };
}

/** Nas páginas de uma cidade: volta à busca da tela inicial. */
export const CHANGE_CITY = changeCity(SEARCH_HASH);

/** Na página de um estado: o começo da tela inicial, onde se escolhe o estado (a busca é só de cidades). */
export const CHANGE_STATE: TopBarAction = { href: '#inicio', text: 'Trocar estado', icon: 'trocar', long: true };

/** Nas páginas de uma distribuidora: a lista de onde se escolhe outra. */
export function changeDistributor(href: string): TopBarAction {
  return { href, text: 'Trocar distribuidora', icon: 'trocar', long: true };
}
