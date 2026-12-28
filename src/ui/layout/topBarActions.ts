import { SEARCH_HASH } from '../../domain/rules/addresses.ts';
import type { TopBarAction } from './TopBar.tsx';

/** Botão da barra nas páginas sem cidade: volta ao início. */
export const GO_HOME: TopBarAction = { href: '#inicio', text: 'Página inicial', icon: 'lampada' };

/** Nas páginas de uma cidade: volta à busca. */
export const CHANGE_CITY: TopBarAction = { href: SEARCH_HASH, text: 'Trocar cidade', icon: 'trocar' };

/** Na página de um estado: o começo da tela inicial, onde se escolhe o estado (a busca é só de cidades). */
export const CHANGE_STATE: TopBarAction = { href: '#inicio', text: 'Trocar estado', icon: 'trocar', long: true };

/** Nas páginas de uma distribuidora: a lista de onde se escolhe outra. */
export function changeDistributor(href: string): TopBarAction {
  return { href, text: 'Trocar distribuidora', icon: 'trocar', long: true };
}
