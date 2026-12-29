import type { Item } from './items.ts';

const DAYS_IN_MONTH = 30;
const DAYS_IN_WEEK = 7;
const HOURS_IN_DAY = 24;

/** Horas ligado num dia comum. */
function hoursOfUse({ usage, use, allDay }: Item): number {
  if (allDay) return HOURS_IN_DAY;
  return usage === 'minutes' ? use / 60 : use;
}

/** Potência média enquanto está ligado, em kW: a do consumo medido num mês, quando há; senão, a da etiqueta. */
const averageKw = ({ usage, energyKwh, watts }: Item) =>
  usage === 'always' && energyKwh !== null ? energyKwh / (DAYS_IN_MONTH * HOURS_IN_DAY) : watts / 1000;

/** Uma lavagem sem consumo medido conta como uma hora de máquina ligada. */
const washKwh = ({ energyKwh, watts }: Item) => energyKwh ?? watts / 1000;

/** Consumo de um dia comum, em kWh, já com a quantidade. */
export function dailyKwh(item: Item): number {
  const { usage, use, quantity } = item;
  if (usage === 'washes') return (quantity * washKwh(item) * use) / DAYS_IN_WEEK;
  return quantity * averageKw(item) * hoursOfUse(item);
}

export function totalDailyKwh(items: readonly Item[]): number {
  return items.reduce((sum, item) => sum + dailyKwh(item), 0);
}

export function monthlyKwh(items: readonly Item[]): number {
  return totalDailyKwh(items) * DAYS_IN_MONTH;
}

/**
 * Consumo de um aparelho numa falta de luz, supondo que a pessoa o está usando: o menor entre as horas da falta e as de
 * uso de cada dia. Da máquina de lavar conta uma lavagem, até a falta durar mais que o intervalo entre elas.
 */
function itemOutageKwh(item: Item, hours: number): number {
  const days = hours / HOURS_IN_DAY;
  if (item.usage === 'washes') {
    const washes = hours > 0 ? Math.max(Math.min(item.use, 1), (days * item.use) / DAYS_IN_WEEK) : 0;
    return item.quantity * washKwh(item) * washes;
  }
  const wholeDays = Math.floor(days);
  const rest = hours - wholeDays * HOURS_IN_DAY;
  return wholeDays * dailyKwh(item) + item.quantity * averageKw(item) * Math.min(rest, hoursOfUse(item));
}

/** Consumo, em kWh, do que a pessoa marcou para ficar ligado numa falta de luz de `hours` horas. */
export function outageKwh(items: readonly Item[], hours: number): number {
  return items.reduce((sum, item) => (item.inOutage ? sum + itemOutageKwh(item, hours) : sum), 0);
}
