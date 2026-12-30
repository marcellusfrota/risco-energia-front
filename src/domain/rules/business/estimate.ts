import type { HourProfile } from '../../models/hourProfile.ts';
import { halfHours, twoFigures } from './rounding.ts';
import { type Schedule, shareOf, weeklyHours } from './schedule.ts';

/** Semanas de um mês médio: 365 dias em 12 meses. */
const WEEKS_PER_MONTH = 365 / 7 / 12;

/** O que a pessoa sabe do negócio: as vendas de um mês ou o valor de uma hora aberta. */
export interface Money {
  readonly kind: 'monthlySales' | 'perHour';
  readonly amount: number;
}

/** A cidade no período da ficha. */
export interface BusinessPlace {
  readonly hours: number;
  readonly interruptions: number;
}

export interface BusinessCase {
  readonly place: BusinessPlace;
  /** Em que horas da semana falta luz no estado. */
  readonly profile: HourProfile;
  readonly schedule: Schedule;
  readonly money: Money;
  /** Quanto custa cada queda, além do tempo parado; nulo sem ele. */
  readonly outageCost: number | null;
}

/** Os números como aparecem na tela: o total soma o que a pessoa vê. */
export interface BusinessEstimate {
  /** Horas sem luz com o negócio aberto, de meia em meia; zero é menos de meia hora. */
  readonly openHours: number;
  /** Quanto o negócio vende nesse tempo. */
  readonly amount: number;
  readonly outages: { readonly count: number; readonly each: number; readonly cost: number } | null;
  readonly total: number;
}

/** As horas da cidade que caem no horário do negócio, pelo padrão do estado, e o que elas valem. */
export function businessEstimate({ place, profile, schedule, money, outageCost }: BusinessCase): BusinessEstimate {
  const openHours = place.hours * shareOf(profile.hours, schedule);
  const perHour = money.kind === 'perHour' ? money.amount : money.amount / (weeklyHours(schedule) * WEEKS_PER_MONTH);
  const amount = twoFigures(openHours * perHour);
  // Quem informa o custo quer vê-lo na conta: menos de meia queda no período ainda conta uma.
  const count = Math.max(1, Math.round(place.interruptions * shareOf(profile.outages, schedule)));
  const outages = outageCost === null || place.interruptions === 0 ? null : { count, each: outageCost, cost: count * outageCost };
  return { openHours: halfHours(openHours), amount, outages, total: amount + (outages?.cost ?? 0) };
}
