import { describe, expect, it } from 'vitest';
import { commonHouse, enelCeTariff, fortalezaSun } from '../../../test/fixtures-solar.ts';
import { type Draft, EMPTY_DRAFT } from './draft.ts';
import { freeItem, type Item } from './items.ts';
import { solarReport, type SolarPlace } from './report.ts';
import { printSheet, sheetItem } from './sheet.ts';

const items = commonHouse;
const itemNamed = (name: string): Item => {
  const found = items.find((item) => item.name === name);
  if (found === undefined) throw new Error(`Sem ${name} na casa comum`);
  return found;
};
const fortaleza: SolarPlace = {
  name: 'Fortaleza',
  label: 'Fortaleza (CE)',
  stateIn: 'no Ceará',
  sun: fortalezaSun,
  distributor: { name: 'Enel CE', tariff: enelCeTariff },
  duration: { records: 4000, bandShares: [0.68, 0.23, 0.06, 0.03], coversNinetyPercentMinutes: 222, worstDayShare: 0.07 },
  stateDuration: null,
};
const TODAY = '2026-12-29';
function sheet(draft: Partial<Draft> = {}, place: SolarPlace | null = fortaleza) {
  const known = { draft: { ...EMPTY_DRAFT, ...draft }, items, place };
  return printSheet({ ...known, report: solarReport(known, TODAY) }, TODAY);
}

describe('cada aparelho no papel', () => {
  it('diz quantos são, a potência, o uso e se fica ligado sem luz', () => {
    expect(sheetItem(itemNamed('Lâmpada LED'))).toMatchObject({
      name: 'Lâmpada LED',
      detail: '6 unidades de 8 W, 5 horas por dia. Fica ligado sem luz.',
      consumption: '7,2 kWh por mês',
    });
    expect(sheetItem(itemNamed('Micro-ondas')).detail).toBe('1 unidade de 1.400 W, 20 minutos por dia.');
    expect(sheetItem(itemNamed('Máquina de lavar')).detail).toBe('1 unidade de 500 W, 3 lavagens por semana.');
    expect(sheetItem(itemNamed('Geladeira duplex')).detail).toBe('1 unidade de 120 W, o dia todo. Fica ligado sem luz.');
  });

  it('o que a pessoa pôs para o dia todo, ou tirou dele', () => {
    expect(sheetItem({ ...itemNamed('TV de 43 polegadas'), allDay: true }).detail).toMatch(/, o dia todo\./);
    expect(sheetItem({ ...itemNamed('Geladeira duplex'), allDay: false, use: 12 }).detail).toMatch(/, 12 horas por dia\./);
  });

  it('com menos de 2, fala no singular', () => {
    const tv = itemNamed('TV de 43 polegadas');
    expect(sheetItem({ ...tv, use: 1 }).detail).toMatch(/, 1 hora por dia\./);
    expect(sheetItem({ ...tv, use: 0.5 }).detail).toMatch(/, 0,5 hora por dia\./);
    expect(sheetItem({ ...tv, use: 1.5 }).detail).toMatch(/, 1,5 hora por dia\./);
    expect(sheetItem({ ...itemNamed('Máquina de lavar'), use: 1 }).detail).toMatch(/, 1 lavagem por semana\.$/);
  });

  it('leva o modelo escolhido e avisa quando o valor é o máximo', () => {
    expect(sheetItem({ ...itemNamed('Geladeira duplex'), model: 'Marca A Frio 300, 300 L' }).model).toBe('Marca A Frio 300, 300 L');
    expect(sheetItem(itemNamed('Ferro de passar')).detail).toBe('1 unidade de 1.000 W, 25 minutos por dia. Este valor é o máximo.');
  });

  it('aparelho cadastrado pela pessoa entra igual', () => {
    const pump = freeItem('livre-1', { name: 'Bomba do poço', watts: 750, hours: 2, monthlyKwh: null, motor: true });
    expect(sheetItem(pump)).toMatchObject({ name: 'Bomba do poço', detail: '1 unidade de 750 W, 2 horas por dia.', consumption: '45 kWh por mês' });
  });
});

describe('a folha inteira', () => {
  it('com a cidade, leva tudo o que a página mostra', () => {
    const { subtitle, consumption, amounts, price, system, warnings, items: lines } = sheet();
    expect(subtitle).toBe('Fortaleza (CE), 29/12/2026');
    expect(lines).toHaveLength(items.length);
    expect(consumption).toBe('307 kWh por mês');
    expect(amounts.map(({ value }) => value)).toEqual(['R$ 216', 'R$ 2.588', 'R$ 25.885']);
    expect(price[0]).toMatch(/^Preço usado: R\$ 0,70 por kWh, sem impostos, da Enel CE, em vigor desde 26\/08\/2026/);
    expect(system?.title).toBe('Com a rede da rua');
    expect(system?.facts.map(({ value }) => value)).toContain('5 painéis solares de 550 W');
    expect(system?.notes).toEqual([
      'Em Fortaleza, 9 de cada 10 quedas acabam em até 4 horas. Para isso, bastaria uma bateria de 1,9 kWh.',
      'Conta feita para bateria de lítio e ligação monofásica.',
    ]);
    expect(warnings).toHaveLength(4);
  });

  it('sem a rede da rua, muda o título e não fala da ligação', () => {
    const { system } = sheet({ settings: { ...EMPTY_DRAFT.settings, mode: 'offGrid', chemistry: 'lead' } });
    expect(system?.title).toBe('Sem a rede da rua');
    expect(system?.notes).toEqual(['Conta feita para bateria de chumbo.']);
  });

  it('sem cidade, leva a data, os aparelhos e o consumo', () => {
    expect(sheet({}, null)).toMatchObject({ subtitle: '29/12/2026', amounts: [], price: [], system: null, consumption: '307 kWh por mês' });
  });
});
