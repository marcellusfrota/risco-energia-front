import { describe, expect, it } from 'vitest';
import { applianceTypes, enelCeTariff, fortalezaSun } from '../../../test/fixtures-solar.ts';
import { type Draft, EMPTY_DRAFT } from './draft.ts';
import { commonHouse } from './house.ts';
import { solarReport, type SolarPlace } from './report.ts';

const items = commonHouse(applianceTypes);
const fortaleza: SolarPlace = {
  name: 'Fortaleza',
  label: 'Fortaleza (CE)',
  stateIn: 'no Ceará',
  sun: fortalezaSun,
  distributor: { name: 'Enel CE', tariff: enelCeTariff },
  duration: { records: 4000, bandShares: [0.68, 0.23, 0.06, 0.03], coversNinetyPercentMinutes: 222, worstDayShare: 0.07 },
  stateDuration: null,
};
const report = (draft: Partial<Draft> = {}, place: SolarPlace | null = fortaleza, today = '2026-12-29') =>
  solarReport({ draft: { ...EMPTY_DRAFT, ...draft }, items, place }, today);

describe('o relatório inteiro, para a tela e para o papel', () => {
  it('em Fortaleza, junta o gasto, o sistema, as quedas e os avisos', () => {
    const { price, facts, billNote, outage, warnings, summary } = report();
    expect(price.price).toBe(0.70175);
    expect(facts.map(({ id }) => id)).toEqual(['panels', 'bill', 'battery', 'inverter']);
    expect(facts[1]?.detail).toBe('sua conta em 2027, em vez de R$ 216');
    expect(billNote).toBeNull();
    expect(outage).toBe('Em Fortaleza, 9 de cada 10 quedas acabam em até 4 horas. Para isso, bastaria uma bateria de 1,9 kWh.');
    expect(warnings).toHaveLength(4);
    expect(summary).toEqual(['307 kWh por mês', 'R$ 216 por mês', '5 painéis', '1 bateria']);
  });

  it('sem cidade, só o consumo; o preço da pessoa já dá o gasto', () => {
    expect(report({}, null)).toMatchObject({ facts: [], outage: null, summary: ['307 kWh por mês'] });
    expect(report({ ownPrice: 1 }, null).summary).toEqual(['307 kWh por mês', 'R$ 307 por mês']);
  });

  it('sem a rede da rua, a frase das quedas não se aplica', () => {
    expect(report({ settings: { ...EMPTY_DRAFT.settings, mode: 'offGrid' } }).outage).toBeNull();
  });

  it('as horas que a pessoa escolheu mudam a bateria', () => {
    const long = report({ settings: { ...EMPTY_DRAFT.settings, outageHours: 48 } });
    expect(long.outage).toMatch(/^Você quer aguentar 48 horas sem luz\. Para isso, é preciso ter/);
    expect(long.summary.at(-1)).toBe('2 baterias');
  });

  it('a regra é a do ano no aparelho', () => {
    expect(report({}, fortaleza, '2028-03-01').facts[1]?.detail).toMatch(/^sua conta em 2028/);
    const later = report({}, fortaleza, '2029-01-01');
    expect(later.facts.map(({ id }) => id)).toEqual(['panels', 'battery', 'inverter']);
    expect(later.billNote).toMatch(/^A regra de 2029/);
  });
});
