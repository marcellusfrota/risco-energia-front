import type { ApplianceUsage } from '../../models/appliance.ts';

/** Um intervalo aceito pela calculadora. */
export interface Range {
  readonly min: number;
  readonly max: number;
  /** O que se pode escrever depois do número, em minúsculas. Qualquer outra palavra é erro. */
  readonly units?: readonly string[];
  /** Só números inteiros. */
  readonly whole?: true;
}

const WATT = ['w', 'watt', 'watts'];
const KWH = ['kwh'];
const HOUR = ['h', 'hora', 'horas'];
const REAIS = ['real', 'reais'];

export const QUANTITY: Range = { min: 1, max: 99, whole: true };
export const WATTS: Range = { min: 1, max: 20_000, units: WATT };
/** Consumo de um mês, em kWh, no aparelho fora da lista. */
export const MONTHLY_KWH: Range = { min: 0.1, max: 5000, units: KWH };
export const PRICE: Range = { min: 0.1, max: 5, units: REAIS };
export const PANEL_WATTS: Range = { min: 50, max: 1000, units: WATT, whole: true };
export const BATTERY_KWH: Range = { min: 0.1, max: 100, units: KWH };
export const OUTAGE_HOURS: Range = { min: 0.5, max: 72, units: HOUR };
export const BUDGET: Range = { min: 1, max: 10_000_000, units: REAIS };
/** Linhas na lista: bem mais que uma casa cheia. */
export const MAX_ITEMS = 60;

/** Quanto se pode usar: horas ou minutos num dia, ou lavagens numa semana. */
export const USE: Readonly<Record<ApplianceUsage, Range>> = {
  always: { min: 0, max: 24, units: HOUR },
  hours: { min: 0, max: 24, units: HOUR },
  minutes: { min: 0, max: 24 * 60, units: ['min', 'minuto', 'minutos'] },
  washes: { min: 0, max: 50, units: ['lavagem', 'lavagens'] },
};

export function isWithin(value: number, { min, max }: Range): boolean {
  return Number.isFinite(value) && value >= min && value <= max;
}

/** O valor dentro do intervalo; o que não é número vira o mínimo. */
export function clamp(value: number, { min, max }: Range): number {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
}
