import type { Range } from '../../format/typedNumber.ts';

/** Com a rede da rua (híbrido) ou sem ela (off-grid). */
export type Mode = 'grid' | 'offGrid';
export type Chemistry = 'lithium' | 'lead';
/** Ligação de uma, duas ou três fases. */
export type Connection = 'single' | 'two' | 'three';

export interface Settings {
  readonly mode: Mode;
  readonly panelWatts: number;
  readonly chemistry: Chemistry;
  /** Energia de cada bateria, em kWh. */
  readonly batteryKwh: number;
  /** Horas sem luz que a pessoa quer aguentar; nulo: o tempo que cobre 9 de cada 10 quedas da cidade. */
  readonly outageHours: number | null;
  readonly connection: Connection;
}

/** Painel comum hoje e bateria de 51,2 V e 100 Ah. */
export const DEFAULT_SETTINGS: Settings = {
  mode: 'grid',
  panelWatts: 550,
  chemistry: 'lithium',
  batteryKwh: 5.12,
  outageHours: null,
  connection: 'single',
};

/** Consumo mínimo cobrado por mês, em kWh (REN ANEEL 1.000/2021, art. 291). */
export const MINIMUM_KWH: Readonly<Record<Connection, number>> = { single: 30, two: 50, three: 100 };

/** Dias sem sol que a bateria aguenta longe da rede. */
export const DAYS_WITHOUT_SUN: Range = { min: 2, max: 4 };
