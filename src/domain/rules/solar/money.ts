import type { Tariff } from '../../models/tariff.ts';
import { sharedEnergyCost } from './creditRules.ts';
import { type Connection, MINIMUM_KWH } from './settings.ts';

export interface Bill {
  readonly month: number;
  readonly year: number;
  /** Sem contar aumento de tarifa. */
  readonly decade: number;
}

export function bill(monthlyKwh: number, price: number): Bill {
  const month = monthlyKwh * price;
  return { month, year: month * 12, decade: month * 120 };
}

export interface PriceTerms {
  /** O preço usado: o da ANEEL ou o da conta da pessoa. */
  readonly price: number;
  readonly tariff: Tariff | null;
  readonly connection: Connection;
}

export interface BillRange {
  /** De quem usa quase tudo na hora do sol. */
  readonly low: number;
  /** De quem manda tudo para a rede e busca de volta. */
  readonly high: number;
}

export function isBelowMinimum(monthlyKwh: number, connection: Connection): boolean {
  return monthlyKwh <= MINIMUM_KWH[connection];
}

/**
 * A conta de quem tem painéis, por mês. O mínimo é um piso (REN ANEEL 1.000/2021, art. 655-I), e só o encargo novo se
 * soma a ele (art. 310-A). Com o preço da conta da pessoa, que traz os impostos, tudo sobe na mesma proporção.
 */
export function solarBillRange(monthlyKwh: number, { price, tariff, connection }: PriceTerms, year: number): BillRange | null {
  if (tariff === null) return null;
  const cost = sharedEnergyCost(tariff, year);
  if (cost === null) return null;
  const scale = price / tariff.full;
  const minimum = MINIMUM_KWH[connection] * price;
  return {
    low: minimum,
    high: Math.max(minimum, monthlyKwh * cost.wire * scale) + monthlyKwh * cost.charge * scale,
  };
}

export interface BudgetTime {
  readonly years: number;
  readonly months: number;
}

/** A quantos anos e meses do gasto de hoje o orçamento equivale. */
export function budgetTime(amount: number, monthlyBill: number): BudgetTime | null {
  if (!(amount > 0) || !(monthlyBill > 0)) return null;
  const months = Math.floor(amount / monthlyBill + 1e-9);
  return { years: Math.floor(months / 12), months: months % 12 };
}
