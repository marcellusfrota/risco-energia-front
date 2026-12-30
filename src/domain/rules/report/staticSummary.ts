import { CITY_HALLS_HASH } from '../addresses.ts';
import { CITY_HALLS } from '../audience/audiences.ts';
import type { StaticSummary } from '../staticSummary.ts';
import { REPORT_LEAD, REPORT_NAME } from './texts.ts';

/** Página estática do relatório do município: o que a folha traz, para quem lê sem abrir a ferramenta. */
export function reportSummary(): StaticSummary {
  return {
    title: `${REPORT_NAME} sobre a falta de luz · Luzômetro`,
    description:
      'Escolha a cidade e veja uma folha para imprimir: horas sem luz, causas, circuitos com mais horas e perguntas para levar à distribuidora.',
    heading: REPORT_NAME,
    paragraphs: [
      REPORT_LEAD,
      'A folha traz as horas sem luz por consumidor, a média do estado e a posição da cidade, a comparação com o ano anterior, as ' +
        'causas, em quanto tempo a luz volta e os circuitos com mais horas. Dá para imprimir ou salvar em PDF.',
      'As perguntas saem dos números de cada cidade e servem para uma reunião, um ofício ou uma audiência pública.',
      'Os números são estimativas feitas com dados públicos da ANEEL. Não são os indicadores oficiais (DEC e FEC). Eles valem para a ' +
        'cidade como um todo, não para um endereço.',
    ],
    link: { href: `/${CITY_HALLS_HASH.slice(1)}`, text: CITY_HALLS.name },
  };
}
