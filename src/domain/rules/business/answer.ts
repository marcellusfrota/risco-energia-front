import { formatMoney } from '../../format/numbers.ts';
import { capitalize, plural } from '../../format/text.ts';
import type { OutageDuration } from '../../models/duration.ts';
import type { HourProfile } from '../../models/hourProfile.ts';
import type { Meta } from '../../models/meta.ts';
import type { PlaceBase } from '../../models/place.ts';
import { coverHours, coverLabel, hoursLabel, LONGEST_COVER_HOURS } from '../duration/phrases.ts';
import { missingReason } from '../duration/texts.ts';
import { periodLabel } from '../period.ts';
import { statePhrases } from '../states.ts';
import { type BusinessEstimate, businessEstimate, type Money } from './estimate.ts';
import { type Schedule, scheduleLabel } from './schedule.ts';

/** Um número em destaque e o que ele quer dizer. */
export interface Highlight {
  readonly value: string;
  readonly text: string;
}

export interface BusinessAnswer {
  /** As horas de gerador ou bateria; nula quando nem o estado tem o número. */
  readonly reserve: Highlight | null;
  /** Por que a reserva é a do estado. */
  readonly reserveNote: string | null;
  readonly cards: readonly Highlight[];
  readonly total: string | null;
  readonly schedule: string;
  readonly basis: string;
}

export interface AnswerCase {
  readonly city: Pick<PlaceBase, 'name' | 'hours' | 'interruptions' | 'duration'>;
  readonly stateDuration: OutageDuration | null;
  readonly profile: HourProfile;
  readonly meta: Pick<Meta, 'state' | 'sheet'>;
  /** A única cidade do estado. */
  readonly alone: boolean;
  readonly money: Money;
  readonly outageCost: number | null;
  readonly schedule: Schedule;
}

const exactMoney = (value: number) => formatMoney(value, Number.isInteger(value) ? 0 : 2);

function reserveOf({ coversNinetyPercentMinutes: minutes }: OutageDuration, whose: string): Highlight {
  const hours = coverHours(minutes);
  const enough = hours > LONGEST_COVER_HOURS ? 'para atravessar' : hours < 2 ? 'basta em' : 'bastam em';
  return { value: capitalize(coverLabel(minutes)), text: `de gerador ou bateria ${enough} 9 de cada 10 quedas ${whose}.` };
}

function cardsOf({ openHours, amount, outages }: BusinessEstimate, money: Money, months: number): readonly Highlight[] {
  const time = {
    value: openHours === 0 ? 'Menos de meia hora' : `Cerca de ${hoursLabel(openHours)}`,
    text: `sem luz com o negócio aberto, em ${months} meses`,
  };
  const worth = {
    value: amount < 1 ? 'Menos de R$ 1' : `Cerca de ${formatMoney(amount)}`,
    text:
      money.kind === 'monthlySales'
        ? 'é o que você vende nesse tempo'
        : `é quanto vale esse tempo, a ${exactMoney(money.amount)} por hora`,
  };
  if (outages === null) return [time, worth];
  const { count, each, cost } = outages;
  const price = count === 1 ? '' : `, a ${exactMoney(each)} cada`;
  return [time, worth, { value: exactMoney(cost), text: `em cerca de ${count} ${plural(count, 'queda', 'quedas')}${price}` }];
}

/** O resultado por escrito. Nulo sem as horas ou as quedas da cidade: aí não há conta. */
export function businessAnswer(input: AnswerCase): BusinessAnswer | null {
  const { city, stateDuration, profile, meta, alone, money, outageCost, schedule } = input;
  if (city.hours === null || city.interruptions === null) return null;
  const place = { hours: city.hours, interruptions: city.interruptions };
  const estimate = businessEstimate({ place, profile, schedule, money, outageCost });
  const state = statePhrases(meta.state);
  const duration = city.duration ?? stateDuration;
  const own = city.duration !== null;
  const period = periodLabel(meta.sheet);
  const usual = `o horário em que costuma faltar luz${alone ? '' : ` ${state.in}`}`;
  return {
    reserve: duration === null ? null : reserveOf(duration, own ? `de ${city.name}` : state.in),
    reserveNote: own || duration === null ? null : missingReason(city.name, true),
    cards: cardsOf(estimate, money, meta.sheet.months),
    total: estimate.outages === null ? null : `No total, cerca de ${exactMoney(estimate.total)}.`,
    schedule: `Negócio aberto ${scheduleLabel(schedule)}.`,
    basis:
      `Conta feita com as quedas de ${city.name} de ${period}${period.includes(',') ? ',' : ''} e com ${usual}. ` +
      (money.kind === 'monthlySales' ? 'É uma estimativa: parte dos clientes volta depois.' : 'É uma estimativa.'),
  };
}
