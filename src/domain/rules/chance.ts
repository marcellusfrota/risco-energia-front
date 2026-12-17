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
