import { COMPANIES_HASH } from '../addresses.ts';
import { COMPANIES } from '../audience/audiences.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { COMPARE_LEAD, COMPARE_NAME, PLACE_NOTE } from './texts.ts';

/** Página estática de Comparar cidades: o que a comparação traz, para quem lê sem abrir a ferramenta. */
export function compareSummary(): StaticSummary {
  return {
    title: `${COMPARE_NAME}: onde falta menos luz · Luzômetro`,
    description: 'Escolha duas cidades e veja, lado a lado e nos mesmos meses, as horas sem luz, as causas e em quanto tempo a luz volta. Gratuito.',
    heading: COMPARE_NAME,
    paragraphs: [
      COMPARE_LEAD,
      'A comparação traz as horas sem luz por consumidor, em quanto tempo a luz volta e as causas. Entre cidades do mesmo estado, também ' +
        'quantas vezes faltou luz.',
      'Quando a diferença é pequena, a página diz que as duas ficaram quase o mesmo tempo sem luz: a ordem pode trocar no ano seguinte. ' +
        'Diferenças de 20% a 50% se mantiveram no ano seguinte em cerca de 7 de cada 10 comparações; as maiores, em cerca de 9 de cada 10.',
      PLACE_NOTE,
      'Os números são estimativas feitas com dados públicos da ANEEL. Eles valem para a cidade como um todo, não para um endereço.',
    ],
    link: { href: `/${COMPANIES_HASH.slice(1)}`, text: COMPANIES.name },
  };
}
