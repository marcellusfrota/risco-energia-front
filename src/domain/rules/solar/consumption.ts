import type { Item } from './items.ts';

const DAYS_IN_MONTH = 30;
const DAYS_IN_WEEK = 7;
const HOURS_IN_DAY = 24;

/** Horas de uso num dia; uma lavagem sem consumo medido conta como uma hora de máquina ligada. */
function hoursOfUse({ usage, use }: Item): number {
  switch (usage) {
    case 'always':
      return HOURS_IN_DAY;
    case 'hours':
      return use;
    case 'minutes':
      return use / 60;
    case 'washes':
      return use / DAYS_IN_WEEK;
  }
}

const washKwh = ({ energyKwh, watts }: Item) => energyKwh ?? watts / 1000;

/** Consumo de um dia comum, em kWh, já com a quantidade. */
export function dailyKwh(item: Item): number {
  const { usage, use, energyKwh, watts, quantity } = item;
  if (usage === 'washes') return (quantity * washKwh(item) * use) / DAYS_IN_WEEK;
  if (usage === 'always' && energyKwh !== null) return (quantity * energyKwh) / DAYS_IN_MONTH;
  return (quantity * watts * hoursOfUse(item)) / 1000;
}

export function totalDailyKwh(items: readonly Item[]): number {
  return items.reduce((sum, item) => sum + dailyKwh(item), 0);
}

export function monthlyKwh(items: readonly Item[]): number {
  return totalDailyKwh(items) * DAYS_IN_MONTH;
}

/**
 * Consumo de um aparelho numa falta de luz, supondo que a pessoa o está usando: o menor entre as horas da falta e as de
 * uso. O que fica sempre ligado segue proporcional ao tempo. Da máquina de lavar conta uma lavagem, até a falta durar
 * mais que o intervalo entre elas.
 */
function itemOutageKwh(item: Item, hours: number): number {
  const days = hours / HOURS_IN_DAY;
  if (item.usage === 'always') return dailyKwh(item) * days;
  if (item.usage === 'washes') {
    const washes = hours > 0 ? Math.max(Math.min(item.use, 1), (days * item.use) / DAYS_IN_WEEK) : 0;
    return item.quantity * washKwh(item) * washes;
  }
  const wholeDays = Math.floor(days);
  const rest = hours - wholeDays * HOURS_IN_DAY;
  return wholeDays * dailyKwh(item) + (item.quantity * item.watts * Math.min(rest, hoursOfUse(item))) / 1000;
}

/** Consumo, em kWh, do que a pessoa marcou para ficar ligado numa falta de luz de `hours` horas. */
export function outageKwh(items: readonly Item[], hours: number): number {
  return items.reduce((sum, item) => (item.inOutage ? sum + itemOutageKwh(item, hours) : sum), 0);
}
