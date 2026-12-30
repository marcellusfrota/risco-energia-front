import { formatNumber } from '../../format/numbers.ts';
import { parseNumber, type Range, readNumber } from '../../format/typedNumber.ts';
import type { Money } from './estimate.ts';
import { type Day, EVERY_DAY, MONDAY_TO_FRIDAY, MONDAY_TO_SATURDAY, type Schedule } from './schedule.ts';
import { WRONG } from './texts.ts';

export type DaysId = 'weekdays' | 'mondayToSaturday' | 'everyDay' | 'custom';

/** O formulário como a pessoa o vê, antes de conferir. */
export interface BusinessInput {
  readonly moneyKind: Money['kind'];
  readonly amount: string;
  readonly outageCost: string;
  readonly daysId: DaysId;
  /** Os dias marcados um a um, quando `daysId` é `custom`. */
  readonly customDays: readonly Day[];
  readonly opens: number;
  readonly closes: number;
}

export type BusinessField = 'amount' | 'outageCost' | 'days';

export type BusinessReading =
  | { readonly kind: 'ok'; readonly money: Money; readonly outageCost: number | null; readonly schedule: Schedule }
  | { readonly kind: 'error'; readonly field: BusinessField; readonly message: string };

export const FIRST_INPUT: BusinessInput = {
  moneyKind: 'monthlySales', amount: '', outageCost: '', daysId: 'mondayToSaturday', customDays: MONDAY_TO_SATURDAY, opens: 8, closes: 18,
};

const REAIS = ['real', 'reais'];
const AMOUNT: Readonly<Record<Money['kind'], Range>> = {
  monthlySales: { min: 1, max: 1_000_000_000, units: REAIS },
  perHour: { min: 1, max: 10_000_000, units: REAIS },
};
const OUTAGE_COST: Range = { min: 0, max: 10_000_000, units: REAIS };

const PRESETS: Readonly<Record<Exclude<DaysId, 'custom'>, readonly Day[]>> = {
  weekdays: MONDAY_TO_FRIDAY, mondayToSaturday: MONDAY_TO_SATURDAY, everyDay: EVERY_DAY,
};

export function daysOf({ daysId, customDays }: BusinessInput): readonly Day[] {
  return daysId === 'custom' ? [...customDays].sort((a, b) => a - b) : PRESETS[daysId];
}

/** Ao passar a escolher os dias um a um, os que já valiam continuam marcados. */
export function withDays(input: BusinessInput, daysId: DaysId): BusinessInput {
  return { ...input, daysId, customDays: daysOf(input) };
}

/** O valor com os pontos, para a pessoa conferir os zeros; o que não é número fica como foi digitado. */
export function tidyAmount(text: string): string {
  const value = parseNumber(text);
  return value === null ? text : formatNumber(value, Number.isInteger(value) ? 0 : 2);
}

export function readBusiness(input: BusinessInput): BusinessReading {
  const amount = readNumber(input.amount, AMOUNT[input.moneyKind]);
  if (amount === null) return { kind: 'error', field: 'amount', message: WRONG[input.moneyKind] };
  const typedCost = input.outageCost.trim();
  const cost = typedCost === '' ? 0 : readNumber(typedCost, OUTAGE_COST);
  if (cost === null) return { kind: 'error', field: 'outageCost', message: WRONG.outageCost };
  const days = daysOf(input);
  if (days.length === 0) return { kind: 'error', field: 'days', message: WRONG.days };
  return {
    kind: 'ok',
    money: { kind: input.moneyKind, amount },
    outageCost: cost === 0 ? null : cost,
    schedule: { days, opens: input.opens, closes: input.closes },
  };
}
