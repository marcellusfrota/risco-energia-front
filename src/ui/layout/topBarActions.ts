import { SEARCH_HASH } from '../../domain/rules/addresses.ts';
import type { TopBarAction } from './TopBar.tsx';

/** Botão da barra nas páginas sem cidade: volta ao início. */
export const GO_HOME: TopBarAction = { href: '#inicio', text: 'Página inicial', icon: 'lampada' };

/** Nas páginas de um lugar: volta à busca. */
export const CHANGE_CITY: TopBarAction = { href: SEARCH_HASH, text: 'Trocar cidade', icon: 'trocar' };

/** Nas páginas de uma distribuidora: a lista de onde se escolhe outra. */
export function changeDistributor(href: string): TopBarAction {
  return { href, text: 'Trocar distribuidora', icon: 'trocar', long: true };
}
