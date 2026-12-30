import type { StaticSummary } from '../staticSummary.ts';
import { TO_SUN_TAX } from '../sunTax/texts.ts';
import { METHOD, METHOD_TITLE, methodLine, methodSources } from './method.ts';
import { LIST_LEAD, LIST_PRIVACY, SOLAR_LEAD, SOLAR_PAGE_TITLE, SOLAR_TITLE } from './texts.ts';

/** Página estática da calculadora (`/calculadora-solar`): o que ela faz e como, para quem lê sem abrir a ferramenta. */
export function solarSummary(): StaticSummary {
  return {
    title: `${SOLAR_PAGE_TITLE} · Luzômetro`,
    description:
      'Monte a lista dos seus aparelhos e veja o gasto com energia e quantos painéis solares, baterias e que inversor a sua ' +
      'casa pediria, com o preço da sua distribuidora.',
    heading: SOLAR_TITLE,
    paragraphs: [
      SOLAR_LEAD,
      `${LIST_LEAD} ${LIST_PRIVACY}`,
      'O resultado é uma estimativa para começar a conversa com quem instala. Não indicamos marca nem loja.',
      `${METHOD_TITLE}: ${METHOD.map(methodLine).join(' ')}`,
      `Fontes: ${methodSources([]).map(({ label }) => label).join('; ')}.`,
    ],
    link: { href: '/taxacao-do-sol', text: TO_SUN_TAX },
  };
}
