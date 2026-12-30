import { timeLabel } from '../../format/minutes.ts';
import { formatNumber, formatPercent } from '../../format/numbers.ts';
import { orderedCauses } from '../causes.ts';
import { customerBand, type CustomerBand } from './customerBand.ts';
import { monthsLabel, samePeriod, sharedHours, type SharedHours } from './sharedHours.ts';
import type { CitySide } from './side.ts';
import { CLOSE_TITLE, FEW_CIRCUITS, FEW_OUTAGES, KEPT, ROWS, SHARED_MONTHS, winnerTitle } from './texts.ts';
import { verdictOf } from './verdict.ts';

/** Um par de valores, na ordem em que as cidades foram escolhidas. */
type Both<T> = readonly [first: T, second: T];

export interface CompareBar {
  readonly name: string;
  /** "8,9 horas". */
  readonly text: string;
  /** Comprimento da barra, de 0 a 1; a cidade com mais horas enche a linha. */
  readonly share: number;
}

export interface CompareRow {
  readonly label: string;
  readonly values: Both<string>;
}

/** Duas cidades lado a lado, já em texto. */
export interface CityComparison {
  readonly names: Both<string>;
  /** Qual ficou menos tempo sem luz ou que ficaram quase iguais. */
  readonly title: string;
  /** Com que frequência uma diferença desse tamanho se mantém. */
  readonly note: string;
  readonly bars: {
    /** "De novembro de 2025 a outubro de 2026." */
    readonly period: string;
    readonly note: string | null;
    readonly rows: Both<CompareBar>;
  };
  readonly rows: readonly CompareRow[];
  /** Vazia quando uma das cidades não teve horas no período. */
  readonly causes: readonly CompareRow[];
}

/** Os nomes; com a sigla do estado quando são iguais. */
function namesOf(first: CitySide, second: CitySide): Both<string> {
  const nameOf = ({ city, meta }: CitySide) => (first.city.name === second.city.name ? `${city.name} (${meta.state.abbreviation})` : city.name);
  return [nameOf(first), nameOf(second)];
}

const sentence = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;

function barsOf(names: Both<string>, { hours, months, partial }: SharedHours): CityComparison['bars'] {
  const longest = Math.max(...hours);
  const bar = (name: string, value: number): CompareBar => ({
    name, text: `${formatNumber(value)} horas`, share: longest === 0 ? 0 : value / longest,
  });
  return {
    period: sentence(monthsLabel(months)),
    note: partial ? SHARED_MONTHS : null,
    rows: [bar(names[0], hours[0]), bar(names[1], hours[1])],
  };
}

/** Uma linha da tabela; sem valor numa das cidades, a coluna dela diz por quê, e sem nas duas a linha some. */
function rowOf(label: string, [first, second]: Both<string | null>, missing: string): readonly CompareRow[] {
  return first === null && second === null ? [] : [{ label, values: [first ?? missing, second ?? missing] }];
}

const backOf = ({ city }: CitySide) => (city.duration === null ? null : `até ${timeLabel(city.duration.coversNinetyPercentMinutes)}`);

function bandText(band: CustomerBand | null): string | null {
  if (band === null) return null;
  const [low, high] = [formatNumber(band.low), formatNumber(band.high)];
  return low === high ? `cerca de ${low} horas` : `entre ${low} e ${high} horas`;
}

function rowsOf(first: CitySide, second: CitySide): readonly CompareRow[] {
  const samePlaceAndTime = first.city.state === second.city.state && samePeriod(first, second);
  const [mine, other] = [first.city.interruptions, second.city.interruptions];
  return [
    ...(samePlaceAndTime && mine !== null && other !== null
      ? [{ label: ROWS.outages, values: [formatNumber(mine), formatNumber(other)] as const }]
      : []),
    ...rowOf(ROWS.back, [backOf(first), backOf(second)], FEW_OUTAGES),
    ...(samePeriod(first, second)
      ? rowOf(ROWS.band, [bandText(customerBand(first.city.circuits)), bandText(customerBand(second.city.circuits))], FEW_CIRCUITS)
      : []),
  ];
}

/** As parcelas de cada causa, da maior para a menor na soma das duas cidades; "outras causas" no fim. */
function causesOf(first: CitySide, second: CitySide): readonly CompareRow[] {
  const sharesOf = ({ city, meta }: CitySide) => new Map(meta.causes.map(({ key }, i) => [key, city.causeShares[i] ?? 0]));
  const [mine, other] = [sharesOf(first), sharesOf(second)];
  const hasHours = (shares: ReadonlyMap<string, number>) => [...shares.values()].some((share) => share > 0);
  if (!hasHours(mine) || !hasHours(other)) return [];
  const { causes } = first.meta;
  const shareOf = (shares: ReadonlyMap<string, number>, key: string) => shares.get(key) ?? 0;
  return orderedCauses(causes, causes.map(({ key }) => shareOf(mine, key) + shareOf(other, key))).map(({ key, name }) => ({
    label: name,
    values: [formatPercent(shareOf(mine, key)), formatPercent(shareOf(other, key))],
  }));
}

/** As duas cidades lado a lado; nula quando os dados não cobrem os mesmos meses. */
export function compareCities(first: CitySide, second: CitySide): CityComparison | null {
  const shared = sharedHours(first, second);
  if (shared === null) return null;
  const names = namesOf(first, second);
  const [mine, other] = shared.hours;
  const verdict = verdictOf(mine, other);
  const winner = mine < other ? winnerTitle(names[0], names[1]) : winnerTitle(names[1], names[0]);
  return {
    names,
    title: verdict === 'close' ? CLOSE_TITLE : winner,
    note: KEPT[verdict],
    bars: barsOf(names, shared),
    rows: rowsOf(first, second),
    causes: causesOf(first, second),
  };
}
