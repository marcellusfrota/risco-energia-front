import type { Sun } from '../../models/sun.ts';
import type { Tariff } from '../../models/tariff.ts';
import { batteryCapacity, batteryHours, batteryUnits, daysWithoutSun } from './battery.ts';
import { monthlyKwh, outageKwh, totalDailyKwh } from './consumption.ts';
import { gridInverterKw, offGridInverterKw } from './inverter.ts';
import type { Item } from './items.ts';
import { bill, type Bill, type BillRange, isBelowMinimum, solarBillRange } from './money.ts';
import { offGridPanels, onGridPanels, type Panels } from './panels.ts';
import type { Settings } from './settings.ts';

export interface SolarInput {
  readonly items: readonly Item[];
  /** Nulo sem cidade escolhida, ou enquanto a publicação não traz o sol dela. */
  readonly sun: Sun | null;
  readonly price: number | null;
  readonly tariff: Tariff | null;
  /** Horas sem luz que a bateria precisa cobrir. */
  readonly outageHours: number;
  readonly settings: Settings;
  /** Ano da regra usada na conta com painéis. */
  readonly year: number;
}

export interface Battery {
  /** Capacidade exata, para quem procurar uma menor. */
  readonly capacityKwh: number;
  readonly units: number;
}

export interface GridSystem {
  readonly kind: 'grid';
  readonly panels: Panels;
  /** Nula quando nada foi marcado para ficar ligado. */
  readonly battery: (Battery & { readonly hours: number }) | null;
  readonly inverterKw: number;
  /** Nula sem preço, sem regra para o ano ou com consumo até o mínimo. */
  readonly bill: BillRange | null;
}

export interface OffGridSystem {
  readonly kind: 'offGrid';
  readonly panels: Panels;
  readonly battery: Battery;
  readonly daysWithoutSun: number;
  readonly inverterKw: number;
}

export interface SolarResult {
  readonly monthlyKwh: number;
  readonly bill: Bill | null;
  /** O consumo não passa do mínimo cobrado: os painéis não baixariam a conta. */
  readonly belowMinimum: boolean;
  readonly system: GridSystem | OffGridSystem | null;
}

function gridSystem(input: SolarInput, daily: number, sun: Sun): GridSystem {
  const { items, settings, price, tariff, outageHours, year } = input;
  const { chemistry, batteryKwh, connection, panelWatts } = settings;
  const month = monthlyKwh(items);
  const panels = onGridPanels(daily, sun.year, panelWatts);
  const capacityKwh = batteryCapacity(outageKwh(items, outageHours), chemistry);
  const units = batteryUnits(capacityKwh, batteryKwh);
  const hours = batteryHours(items, units * batteryKwh, chemistry);
  const range = price === null || isBelowMinimum(month, connection) ? null : solarBillRange(month, { price, tariff, connection }, year);
  return {
    kind: 'grid',
    panels,
    battery: hours === null ? null : { capacityKwh, units, hours },
    inverterKw: gridInverterKw(items, panels.kw),
    bill: range,
  };
}

function offGridSystem({ items, settings }: SolarInput, daily: number, sun: Sun): OffGridSystem {
  const { chemistry, batteryKwh, panelWatts } = settings;
  const days = daysWithoutSun(sun.worstMonth);
  const capacityKwh = batteryCapacity(daily * days, chemistry);
  return {
    kind: 'offGrid',
    panels: offGridPanels(daily, sun.worstMonth, panelWatts, chemistry),
    battery: { capacityKwh, units: batteryUnits(capacityKwh, batteryKwh) },
    daysWithoutSun: days,
    inverterKw: offGridInverterKw(items),
  };
}

/** A conta inteira, a única entrada da tela. Nula com a lista vazia ou sem consumo nenhum. */
export function solarResult(input: SolarInput): SolarResult | null {
  const { items, sun, price, settings } = input;
  const daily = totalDailyKwh(items);
  if (!(daily > 0)) return null;
  const month = monthlyKwh(items);
  const system = sun === null ? null : settings.mode === 'grid' ? gridSystem(input, daily, sun) : offGridSystem(input, daily, sun);
  return {
    monthlyKwh: month,
    bill: price === null ? null : bill(month, price),
    belowMinimum: isBelowMinimum(month, settings.connection),
    system,
  };
}
