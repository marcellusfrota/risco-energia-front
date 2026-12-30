import { monthYearLabel } from '../../format/dates.ts';
import { monthName } from '../../format/months.ts';
import { formatList } from '../../format/text.ts';
import type { SheetPeriod } from '../../models/meta.ts';
import type { MonthHours } from '../../models/monthlyHours.ts';
import type { CitySide } from './side.ts';

export interface SharedHours {
  /** Os meses que entram, em ordem: "2026-01". */
  readonly months: readonly string[];
  readonly hours: readonly [first: number, second: number];
  /** Uma das fichas tem mais meses do que os comuns: o número pode ser diferente do da página da cidade. */
  readonly partial: boolean;
}

const monthIndex = (month: string) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1;
const monthCode = (index: number) => `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`;

/** Todos os meses entre o primeiro e o último, os dois inclusive. */
function monthsBetween(first: string, last: string): readonly string[] {
  const start = monthIndex(first);
  return Array.from({ length: monthIndex(last) - start + 1 }, (_, i) => monthCode(start + i));
}

function sheetMonths({ start, endExclusive, excludedMonths }: SheetPeriod): readonly string[] {
  const out = new Set(excludedMonths.map((month) => month.slice(0, 7)));
  return monthsBetween(start, monthCode(monthIndex(endExclusive) - 1)).filter((month) => !out.has(month));
}

/** Os meses das contas da cidade. Vêm com ela; nos dados de antes, valem os da ficha do estado. */
function monthsOf({ city, meta }: CitySide): readonly string[] {
  return city.monthlyHours?.map(({ month }) => month) ?? sheetMonths(meta.sheet);
}

/** As fichas das duas cidades cobrem os mesmos meses? */
export function samePeriod(first: CitySide, second: CitySide): boolean {
  return monthsOf(first).join() === monthsOf(second).join();
}

const total = (hours: readonly MonthHours[], months: ReadonlySet<string>) =>
  hours.reduce((sum, { month, hours: value }) => (months.has(month) ? sum + value : sum), 0);

/** As horas de cada cidade, somadas só nos meses que as duas têm; nula quando os dados não deixam comparar. */
export function sharedHours(first: CitySide, second: CitySide): SharedHours | null {
  const [mine, other] = [first.city.monthlyHours, second.city.monthlyHours];
  if (mine === null || other === null) {
    const [a, b] = [first.city.hours, second.city.hours];
    if (a === null || b === null || !samePeriod(first, second)) return null;
    return { months: monthsOf(first), hours: [a, b], partial: false };
  }
  const others = new Set(other.map(({ month }) => month));
  const months = mine.map(({ month }) => month).filter((month) => others.has(month));
  if (months.length === 0) return null;
  const shared = new Set(months);
  return {
    months,
    hours: [total(mine, shared), total(other, shared)],
    partial: mine.length > months.length || other.length > months.length,
  };
}

/** "de janeiro a outubro de 2026, sem setembro". */
export function monthsLabel(months: readonly string[]): string {
  const [first = '', last = first] = [months[0], months.at(-1)];
  if (first === last) return `em ${monthYearLabel(first)}`;
  const sameYear = first.slice(0, 4) === last.slice(0, 4);
  const start = sameYear ? monthName(Number(first.slice(5, 7))) : monthYearLabel(first);
  const range = `de ${start} a ${monthYearLabel(last)}`;
  // Um período de até 12 meses não repete o nome do mês: o ano dele não faz falta.
  const missing = monthsBetween(first, last).filter((month) => !months.includes(month));
  return missing.length === 0 ? range : `${range}, sem ${formatList(missing.map((month) => monthName(Number(month.slice(5, 7)))))}`;
}
