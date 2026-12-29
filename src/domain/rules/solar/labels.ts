import { formatDecimal, formatInteger } from '../../format/numbers.ts';
import { plural } from '../../format/text.ts';
import type { ModelUnit } from '../../models/appliance.ts';
import { hoursLabel } from '../duration/phrases.ts';
import { monthlyKwh } from './consumption.ts';
import type { Item } from './items.ts';
import { roundUp } from './rounding.ts';

const HOURS_IN_DAY = 24;
/** Até aqui o tempo aparece em horas; depois, em dias. */
const LONGEST_IN_HOURS = 72;
const LONGEST_IN_DAYS = 30;

/** Capacidade em kWh, de um em um décimo, sempre para cima. */
export function tenthsUp(kwh: number): string {
  return formatDecimal(roundUp(kwh * 10) / 10, 1);
}

/** O consumo de uma linha da lista, já com a quantidade. */
export function itemConsumption(item: Item): string {
  const kwh = monthlyKwh([item]);
  return kwh > 0 && kwh < 0.1 ? 'menos de 0,1 kWh por mês' : `${formatDecimal(kwh, 1)} kWh por mês`;
}

/** O valor medido de um modelo, na unidade do grupo dele. */
export function modelValue(value: number, unit: ModelUnit): string {
  switch (unit) {
    case 'w':
      return `${formatInteger(value)} W`;
    case 'kwh_month':
      return `${formatDecimal(value, 1)} kWh por mês`;
    case 'kwh_wash':
      return `${formatDecimal(value)} kWh por lavagem`;
  }
}

/** Quantos modelos a busca achou e, quando não cabem todos, como achar o seu. */
export function matchesText(shown: number, total: number): string {
  if (shown === total) return `${formatInteger(total)} ${plural(total, 'modelo', 'modelos')}`;
  return `Mostrando ${shown} de ${formatInteger(total)} modelos. Escreva a marca ou o modelo para achar o seu.`;
}

/** Quanto a bateria dura, sempre para baixo. */
export function batteryTime(hours: number): string {
  if (hours < 1) return 'menos de 1 hora';
  if (hours < 10) return `cerca de ${hoursLabel(Math.floor(hours * 2) / 2)}`;
  if (hours < LONGEST_IN_HOURS) return `cerca de ${Math.floor(hours)} horas`;
  const days = Math.floor(hours / HOURS_IN_DAY);
  return days < LONGEST_IN_DAYS ? `cerca de ${days} dias` : `mais de ${LONGEST_IN_DAYS} dias`;
}

/** Dias seguidos com pouco sol, de meio em meio; são sempre de 2 a 4. */
export function sunlessDays(days: number): string {
  const halves = Math.round(days * 2);
  return `cerca de ${Math.floor(halves / 2)} dias${halves % 2 === 1 ? ' e meio' : ''}`;
}
