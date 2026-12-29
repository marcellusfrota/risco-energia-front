import { CHEMISTRY, INVERTER_EFFICIENCY } from './battery.ts';
import { roundUp } from './rounding.ts';
import type { Chemistry } from './settings.ts';

/** Quanto do sol que bate no painel vira energia usada: calor, sujeira, fios e inversor (CRESESB: de 70% a 80%). */
const PERFORMANCE = 0.75;
/** Folga do sistema que não tem a rede para completar. */
const OFF_GRID_SLACK = 0.9;

export interface Panels {
  readonly count: number;
  /** Potência somada, em kW. */
  readonly kw: number;
}

function panelsFor(kw: number, panelWatts: number): Panels {
  const count = Math.max(1, roundUp((kw * 1000) / panelWatts));
  return { count, kw: (count * panelWatts) / 1000 };
}

/** Com a rede: gerar, na média do ano, o que a casa consome (CRESESB, eq. 6.28). */
export function onGridPanels(daily: number, yearSun: number, panelWatts: number): Panels {
  return panelsFor(daily / PERFORMANCE / yearSun, panelWatts);
}

/** Sem a rede: dar conta do mês com menos sol, com as perdas da bateria e do inversor (CRESESB, eqs. 6.2 e 6.3). */
export function offGridPanels(daily: number, worstMonthSun: number, panelWatts: number, chemistry: Chemistry): Panels {
  const generated = daily / (CHEMISTRY[chemistry].efficiency * INVERTER_EFFICIENCY);
  return panelsFor(generated / (PERFORMANCE * OFF_GRID_SLACK) / worstMonthSun, panelWatts);
}
