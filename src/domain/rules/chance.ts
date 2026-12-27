import { plain, type Segment, strong } from '../format/rich.ts';
import type { ForecastCalendar } from '../models/meta.ts';

export type ChanceKind = 'semana' | 'mes';

export interface ChanceTexts {
  readonly label: string;
  readonly title: string;
  readonly note: string;
}

/** Rótulo, título e nota das telas de chance. Quando o mês previsto começa hoje, é "este mês". */
export function chanceTexts(
  kind: ChanceKind,
  forecast: ForecastCalendar,
  placeName: string,
  isState: boolean,
  stateOf: string,
): ChanceTexts {
  const week = kind === 'semana';
  const currentMonth = forecast.monthStart === forecast.today;
  const average = isState
    ? `Média dos circuitos ${stateOf}, ponderada pelos consumidores.`
    : `Média dos circuitos de ${placeName}, ponderada pelos consumidores.`;
  return {
    label: week ? 'Próxima semana' : currentMonth ? 'Este mês' : 'Próximo mês',
    title: week
      ? `Na próxima semana, de ${forecast.weekLabel}`
      : `${currentMonth ? 'Neste mês' : 'No próximo mês'}, ${forecast.monthLabel}`,
    note: `${average} Estimativa de ${forecast.todayLabel}.`,
  };
}

/**
 * O que o número quer dizer. Ele é a média dos circuitos ponderada pelos consumidores (D-018), por
 * isso a frase fala do circuito de um consumidor típico. `placeOf`: "de Fortaleza", "do Ceará".
 */
export function chanceSentence(placeOf: string): readonly Segment[] {
  return [
    plain('de chance de faltar luz para '),
    strong('100 ou mais consumidores'),
    plain(` em pelo menos um dia, no circuito de um consumidor típico ${placeOf}.`),
  ];
}

/** Aviso para a cidade com mais de um circuito; com um só, a chance da cidade é a mesma. */
export function cityWideChance(circuitCount: number): string | null {
  return circuitCount > 1
    ? 'Na cidade toda, a chance de isso acontecer em algum circuito é maior.'
    : null;
}
