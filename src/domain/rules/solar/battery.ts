import { outageKwh } from './consumption.ts';
import type { Item } from './items.ts';
import { clamp } from './limits.ts';
import { roundUp } from './rounding.ts';
import { type Chemistry, DAYS_WITHOUT_SUN } from './settings.ts';

/** Quanto se aproveita da energia que passa pelo inversor e pelos fios. */
export const INVERTER_EFFICIENCY = 0.85;
const WIRE_EFFICIENCY = 0.95;
/** A bateria perde capacidade com os anos; a conta já parte dela envelhecida. */
const AGING = 0.9;

interface ChemistryFacts {
  /** Quanto se aproveita da energia guardada. */
  readonly efficiency: number;
  /** Até quanto se pode descarregar sem estragar. */
  readonly depth: number;
  /** Capacidade a mais que o manual manda somar. */
  readonly extra: number;
}

/** Manuais do MME (itens 7.3 a 7.6) e do CRESESB. */
export const CHEMISTRY: Readonly<Record<Chemistry, ChemistryFacts>> = {
  lithium: { efficiency: 0.98, depth: 0.9, extra: 1 },
  lead: { efficiency: 0.86, depth: 0.4, extra: 1.1 },
};

/** Parte da capacidade que chega aos aparelhos. */
function usableShare(chemistry: Chemistry): number {
  const { efficiency, depth, extra } = CHEMISTRY[chemistry];
  return (INVERTER_EFFICIENCY * WIRE_EFFICIENCY * efficiency * depth * AGING) / extra;
}

/** Capacidade, em kWh, para entregar `kwh` aos aparelhos. */
export function batteryCapacity(kwh: number, chemistry: Chemistry): number {
  return kwh / usableShare(chemistry);
}

export function batteryUnits(capacity: number, unitKwh: number): number {
  return Math.max(1, roundUp(capacity / unitKwh));
}

/** Dias seguidos com pouco sol, pelo mês pior da cidade (CRESESB, eq. 6.13). */
export function daysWithoutSun(worstMonth: number): number {
  return clamp(4.58 - 0.48 * worstMonth, DAYS_WITHOUT_SUN);
}

/** Acima disto a resposta deixa de fazer sentido para uma falta de luz. */
const LONGEST_HOURS = 24 * 90;

/** Por quantas horas as baterias seguram o que foi marcado; nulo quando nada foi. */
export function batteryHours(items: readonly Item[], capacity: number, chemistry: Chemistry): number | null {
  const usable = capacity * usableShare(chemistry);
  if (outageKwh(items, LONGEST_HOURS) <= 0) return null;
  // O consumo nunca diminui com o tempo: a busca pela metade acha a hora em que ele alcança a bateria.
  let [low, high] = [0, LONGEST_HOURS];
  for (let step = 0; step < 50; step += 1) {
    const middle = (low + high) / 2;
    if (outageKwh(items, middle) <= usable) low = middle;
    else high = middle;
  }
  return low;
}
