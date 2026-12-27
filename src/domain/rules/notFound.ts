import { SEARCH_HASH } from './addresses.ts';
import { outagePath } from './outage/links.ts';
import { OUTAGE_TITLE } from './outage/texts.ts';
import type { StaticSummary } from './staticSummary.ts';

/** Página de endereço que não existe (D-072). */
export const NOT_FOUND = {
  title: 'Não encontramos esta página',
  documentTitle: 'Página não encontrada',
  /** Curto, para caber na barra do celular. */
  barTitle: 'Não encontrada',
  text: 'O endereço pode ter mudado ou ter sido digitado com algum erro.',
  search: { href: SEARCH_HASH, text: 'Buscar a sua cidade' },
} as const;

/** A mesma página em HTML, para quem a lê sem o JavaScript. */
export function notFoundSummary(): StaticSummary {
  return {
    title: `${NOT_FOUND.documentTitle} · Luzômetro`,
    description: NOT_FOUND.text,
    heading: NOT_FOUND.title,
    intro: [NOT_FOUND.text],
    links: [{ href: outagePath(), text: OUTAGE_TITLE }],
    paragraphs: [],
    link: { href: '/', text: NOT_FOUND.search.text },
  };
}
