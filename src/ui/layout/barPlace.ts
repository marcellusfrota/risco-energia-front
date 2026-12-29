import { SEARCH_HASH } from '../../domain/rules/addresses.ts';

/** O lugar mostrado na barra, que é também o botão para trocar de lugar. */
export interface BarPlace {
  readonly name: string;
  readonly href: string;
  /** O que o botão faz, para o leitor de tela. */
  readonly change: string;
}

/** Nas páginas de uma cidade: a busca da tela inicial, ou a da própria página. */
export function changeCity(name: string, href: string = SEARCH_HASH): BarPlace {
  return { name, href, change: 'trocar cidade' };
}

/** Na página de um estado: o começo da tela inicial, onde se escolhe o estado (a busca é só de cidades). */
export function changeState(name: string): BarPlace {
  return { name, href: '#inicio', change: 'trocar estado' };
}

/** Nas páginas de uma distribuidora: a lista de onde se escolhe outra. */
export function changeDistributor(name: string, href: string): BarPlace {
  return { name, href, change: 'trocar distribuidora' };
}
