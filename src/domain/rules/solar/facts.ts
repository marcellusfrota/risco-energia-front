import { formatDecimal, formatInteger } from '../../format/numbers.ts';
import { plural } from '../../format/text.ts';
import { sharedEnergyCost } from './creditRules.ts';
import { batteryTime, sunlessDays } from './labels.ts';
import type { BillRange } from './money.ts';
import { formatMoney } from './numbers.ts';
import type { Panels } from './panels.ts';
import type { GridSystem, OffGridSystem, SolarInput, SolarResult } from './result.ts';
import type { Settings } from './settings.ts';

/** Uma linha do resultado: o que a casa pede e o que isso quer dizer. */
export interface Fact {
  readonly id: 'panels' | 'bill' | 'battery' | 'inverter';
  readonly value: string;
  readonly detail: string;
}

/** Um valor em reais e o que ele cobre. */
export interface Amount {
  readonly id: 'month' | 'year' | 'decade';
  readonly value: string;
  readonly detail: string;
}

type Terms = Pick<SolarInput, 'settings' | 'price' | 'tariff' | 'year'>;

const panelsCount = ({ count }: Panels) => `${formatInteger(count)} ${plural(count, 'painel', 'painéis')}`;
const batteriesCount = (units: number) => `${formatInteger(units)} ${plural(units, 'bateria', 'baterias')}`;
const panelsValue = (panels: Panels, { panelWatts }: Settings) =>
  `${panelsCount(panels)} ${plural(panels.count, 'solar', 'solares')} de ${formatInteger(panelWatts)} W`;
const batteryValue = (units: number, { batteryKwh }: Settings) => `${batteriesCount(units)} de ${formatDecimal(batteryKwh)} kWh`;

function billFact({ low, high }: BillRange, today: number, year: number): Fact {
  const [from, to] = [formatMoney(low), formatMoney(high)];
  return {
    id: 'bill',
    value: from === to ? `Cerca de ${from} por mês` : `De ${from} a ${to} por mês`,
    detail: `sua conta em ${year}, em vez de ${formatMoney(today)}`,
  };
}

function batteryFact({ battery }: GridSystem, settings: Settings): Fact {
  if (battery === null) return { id: 'battery', value: 'Sem bateria', detail: 'nada está marcado para ficar ligado quando falta luz' };
  const { units, hours } = battery;
  return {
    id: 'battery',
    value: batteryValue(units, settings),
    detail: `${plural(units, 'dura', 'duram')} ${batteryTime(hours)} com o que você marcou`,
  };
}

function gridFacts(system: GridSystem, bill: SolarResult['bill'], { settings, year }: Terms): readonly Fact[] {
  const { panels, inverterKw } = system;
  return [
    {
      id: 'panels',
      value: panelsValue(panels, settings),
      detail: `${plural(panels.count, 'gera', 'geram')}, na média do ano, o que a casa consome`,
    },
    ...(system.bill === null || bill === null ? [] : [billFact(system.bill, bill.month, year)]),
    batteryFact(system, settings),
    {
      id: 'inverter',
      value: `Inversor híbrido a partir de ${formatDecimal(inverterKw)} kW`,
      detail: system.battery === null ? 'recebe a rede e os painéis solares, e aceita bateria depois' : 'recebe a rede, os painéis solares e a bateria',
    },
  ];
}

function offGridFacts({ panels, battery, daysWithoutSun, inverterKw }: OffGridSystem, { settings }: Terms): readonly Fact[] {
  const { units } = battery;
  return [
    {
      id: 'panels',
      value: panelsValue(panels, settings),
      detail: `${plural(panels.count, 'dá', 'dão')} conta da casa até no mês com menos sol`,
    },
    {
      id: 'battery',
      value: batteryValue(units, settings),
      detail: `${plural(units, 'aguenta', 'aguentam')} ${sunlessDays(daysWithoutSun)} com pouco sol`,
    },
    {
      id: 'inverter',
      value: `Inversor off-grid a partir de ${formatDecimal(inverterKw)} kW`,
      detail: 'liga tudo da lista ao mesmo tempo',
    },
  ];
}

/** O sistema em frases, na ordem da página; vazio enquanto não há cidade. */
export function systemFacts({ system, bill }: SolarResult, terms: Terms): readonly Fact[] {
  if (system === null) return [];
  return system.kind === 'grid' ? gridFacts(system, bill, terms) : offGridFacts(system, terms);
}

/** Por que a conta com painéis não aparece, ou o que falta nela; nulo quando não há o que explicar. */
export function billNote(result: SolarResult | null, { price, tariff, year }: Terms): string | null {
  if (result?.system?.kind !== 'grid') return null;
  if (result.belowMinimum) return 'O seu consumo não passa do mínimo cobrado na conta de luz. Os painéis não baixariam o valor.';
  if (price === null) return null;
  if (tariff === null) return 'Sem o preço da ANEEL, não dá para estimar a conta com painéis.';
  const cost = sharedEnergyCost(tariff, year);
  if (cost === null) {
    return `A regra de ${year} para quem tem painéis ainda não foi definida. Por isso, a conta com painéis não aparece.`;
  }
  if (cost.chargeYear === null || cost.chargeYear === year) return null;
  return `O encargo de ${year} ainda não estava publicado quando fizemos esta conta. Ela usa o de ${cost.chargeYear}.`;
}

/** O gasto de hoje, sem painéis; vazio sem preço. */
export function billAmounts(bill: SolarResult['bill']): readonly Amount[] {
  if (bill === null) return [];
  return [
    { id: 'month', value: formatMoney(bill.month), detail: 'por mês' },
    { id: 'year', value: formatMoney(bill.year), detail: 'por ano' },
    { id: 'decade', value: formatMoney(bill.decade), detail: 'em 10 anos, sem contar aumento de tarifa' },
  ];
}

/** O resultado em poucas palavras: acompanha a lista na tela e é o que o leitor de tela anuncia. */
export function summaryParts(result: SolarResult | null): readonly string[] {
  if (result === null) return [];
  const { monthlyKwh, bill, system } = result;
  return [
    `${formatInteger(monthlyKwh)} kWh por mês`,
    ...(bill === null ? [] : [`${formatMoney(bill.month)} por mês`]),
    ...(system === null ? [] : [panelsCount(system.panels)]),
    ...(system?.battery ? [batteriesCount(system.battery.units)] : []),
  ];
}
