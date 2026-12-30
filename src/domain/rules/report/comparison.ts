import { MONTHS_LONG, monthName } from '../../format/months.ts';
import { formatNumber } from '../../format/numbers.ts';
import { formatList } from '../../format/text.ts';
import type { DistributorSeries, RecentComparison, YearPoint } from '../../models/distributorSeries.ts';
import type { Municipality } from '../../models/municipality.ts';
import type { YearComparison } from '../../models/yearComparison.ts';

/** Com menos meses do que isso neste ano, valem os dois últimos anos completos: a regra da conta da cidade. */
const MIN_MONTHS = 3;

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

/** Quantos meses entram: "janeiro a março", sem fevereiro, são 2. */
function monthCount({ label, monthsOut }: RecentComparison): number {
  return MONTHS_LONG.findIndex((month) => label.endsWith(month)) + 1 - monthsOut.length;
}

/** Os dois últimos anos completos; nula com mês sem dado em um deles, que deixaria os anos desiguais. */
function fullYears(years: readonly YearPoint[]): YearComparison | null {
  const [before, last] = years.slice(-2);
  if (before === undefined || last === undefined || before.year !== last.year - 1) return null;
  if (before.hours === null || last.hours === null) return null;
  if (before.missingMonths.length + last.missingMonths.length > 0) return null;
  return { year: last.year, label: `${monthName(1)} a ${monthName(12)}`, monthsOut: [], hours: last.hours, previousHours: before.hours };
}

function ofDistributor({ years, recent }: DistributorSeries): YearComparison | null {
  if (recent === null || monthCount(recent) < MIN_MONTHS) return fullYears(years);
  const { year, label, monthsOut, current: { hours }, previous: { hours: previousHours } } = recent;
  return hours === null || previousHours === null ? null : { year, label, monthsOut, hours, previousHours };
}

/** `series` é da distribuidora com mais consumidores na cidade, a primeira da lista dela. */
export function reportYears(city: Municipality, series: DistributorSeries | null): ReportYears | null {
  const own = city.yearComparison;
  if (own !== null) return { title: `Horas sem luz ${comparedMonths(own)}`, note: null, bars: barsOf(own) };
  const whole = series && ofDistributor(series);
  const [distributor] = city.distributors;
  if (whole === null || distributor === undefined) return null;
  return {
    title: `Horas sem luz em toda a área da ${distributor.name}, ${comparedMonths(whole)}`,
    note: `Os dados não permitem comparar os dois anos só em ${city.name}.`,
    bars: barsOf(whole),
  };
}
