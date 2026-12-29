import { formatDate } from '../../format/dates.ts';
import { formatPercent } from '../../format/numbers.ts';
import { compareNames, formatList } from '../../format/text.ts';
import type { Tariff } from '../../models/tariff.ts';
import { sharedEnergyCost, WIRE_SHARE } from '../solar/creditRules.ts';

/** O que a tabela precisa de cada distribuidora. */
export interface PricedDistributor {
  readonly code: string;
  readonly name: string;
  readonly tariff?: Tariff | null;
}

/** Valores em reais por 100 kWh, sem impostos. */
export interface SunTaxRow {
  readonly code: string;
  readonly name: string;
  readonly without: number;
  /** O custo da energia que vai e volta, em cada um dos dois anos. */
  readonly costs: readonly [first: number, second: number];
  /** Fração economizada no segundo ano, em relação a quem não tem painel. */
  readonly saving: number;
}

export interface SunTaxTable {
  readonly years: readonly [first: number, second: number];
  readonly rows: readonly SunTaxRow[];
  readonly notes: readonly string[];
}

const KWH = 100;
const FIRST_TABLE_YEAR = 2027;

/** A parte do Fio B cobrada em cada ano, em texto, com o fim da regra conhecida. */
export function yearShares(): readonly { readonly year: string; readonly share: string }[] {
  const known = Object.entries(WIRE_SHARE).map(([year, share]) => ({ year, share: formatPercent(share) }));
  const last = Math.max(...known.map(({ year }) => Number(year)));
  return [...known, { year: `${last + 1} em diante`, share: 'ainda sem regra' }];
}

function rowOf({ code, name }: PricedDistributor, tariff: Tariff, [first, second]: SunTaxTable['years']): SunTaxRow | null {
  const [before, after] = [sharedEnergyCost(tariff, first), sharedEnergyCost(tariff, second)];
  if (before === null || after === null) return null;
  const costs = [(before.wire + before.charge) * KWH, (after.wire + after.charge) * KWH] as const;
  const without = tariff.full * KWH;
  return { code, name, without, costs, saving: 1 - costs[1] / without };
}

function tableNotes(priced: readonly (PricedDistributor & { readonly tariff: Tariff })[], year: number, today: string): readonly string[] {
  const oldest = priced.map(({ tariff }) => tariff.checkedOn).sort()[0];
  const expired = priced.filter(({ tariff }) => tariff.validUntil < today).map(({ name }) => name).sort(compareNames);
  const chargeYear = priced[0] === undefined ? null : (sharedEnergyCost(priced[0].tariff, year)?.chargeYear ?? null);
  return [
    ...(oldest === undefined ? [] : [`Preços conferidos na ANEEL em ${formatDate(oldest)}. Cada distribuidora muda o dela uma vez por ano.`]),
    ...(expired.length === 0 ? [] : [
      expired.length === 1
        ? `O preço da ${formatList(expired)} já venceu, e o novo ainda não chegou aqui.`
        : `Os preços de ${formatList(expired)} já venceram, e os novos ainda não chegaram aqui.`,
    ]),
    ...(chargeYear === null || chargeYear === year ? [] : [
      `O percentual do ECR de ${year} ainda não estava publicado quando fizemos esta conta. A tabela usa o de ${chargeYear}.`,
    ]),
  ];
}

/**
 * Dois anos lado a lado: 2026 e 2027 até o fim de 2027; depois, o anterior e o do aparelho. Nula quando a regra do ano
 * ainda não existe. `today` em ISO.
 */
export function sunTaxTable(distributors: readonly PricedDistributor[], today: string): SunTaxTable | null {
  const year = Math.max(FIRST_TABLE_YEAR, Number(today.slice(0, 4)));
  if (WIRE_SHARE[year] === undefined) return null;
  const years = [year - 1, year] as const;
  // A mesma distribuidora pode atender dois estados.
  const unique = [...new Map(distributors.map((d) => [d.code, d])).values()];
  const priced = unique.flatMap((d) => (d.tariff == null ? [] : [{ ...d, tariff: d.tariff }]));
  const rows = priced
    .flatMap((d) => rowOf(d, d.tariff, years) ?? [])
    .sort((a, b) => compareNames(a.name, b.name));
  return { years, rows, notes: tableNotes(priced, year, today) };
}
