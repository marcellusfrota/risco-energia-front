import { monthName } from '../../format/months.ts';
import { formatNumber } from '../../format/numbers.ts';
import { formatList } from '../../format/text.ts';
import type { RecentComparison } from '../../models/distributorSeries.ts';
import type { Municipality } from '../../models/municipality.ts';
import type { YearComparison } from '../../models/yearComparison.ts';

export interface YearBar {
  readonly year: number;
  /** "8,6 horas". */
  readonly text: string;
  /** Comprimento da barra, de 0 a 1; o ano com mais horas enche a linha. */
  readonly share: number;
}

/** As horas de dois anos, nos mesmos meses: da cidade ou, sem ela, da distribuidora inteira. */
export interface ReportYears {
  readonly title: string;
  /** Por que o número não é da cidade; nula quando é. */
  readonly note: string | null;
  readonly bars: readonly YearBar[];
}

/** "de janeiro a outubro, sem setembro". */
export function comparedMonths({ label, monthsOut }: Pick<YearComparison, 'label' | 'monthsOut'>): string {
  return `de ${label}${monthsOut.length === 0 ? '' : `, sem ${formatList(monthsOut.map(monthName))}`}`;
}

function barsOf({ year, hours, previousHours }: YearComparison): readonly YearBar[] {
  const longest = Math.max(hours, previousHours);
  const bar = (of: number, value: number): YearBar => ({
    year: of, text: `${formatNumber(value)} horas`, share: longest === 0 ? 0 : value / longest,
  });
  return [bar(year - 1, previousHours), bar(year, hours)];
}

function ofDistributor(recent: RecentComparison | null): YearComparison | null {
  if (recent === null) return null;
  const { year, label, monthsOut, current: { hours }, previous: { hours: previousHours } } = recent;
  return hours === null || previousHours === null ? null : { year, label, monthsOut, hours, previousHours };
}

/** `recent` é da distribuidora com mais consumidores na cidade, a primeira da lista dela. */
export function reportYears(city: Municipality, recent: RecentComparison | null): ReportYears | null {
  const own = city.yearComparison;
  if (own !== null) return { title: `Horas sem luz ${comparedMonths(own)}`, note: null, bars: barsOf(own) };
  const whole = ofDistributor(recent);
  const [distributor] = city.distributors;
  if (whole === null || distributor === undefined) return null;
  return {
    title: `Horas sem luz em toda a área da ${distributor.name}, ${comparedMonths(whole)}`,
    note: `Os dados não permitem comparar os dois anos só em ${city.name}.`,
    bars: barsOf(whole),
  };
}
