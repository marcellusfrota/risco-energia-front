import { describe, expect, it } from 'vitest';
import { applianceTypes, commonHouse, fridge } from '../../../test/fixtures-solar.ts';
import { dailyKwh, outageKwh, totalDailyKwh } from './consumption.ts';
import { type Item, itemOf } from './items.ts';

const item = (id: string, change: Partial<Item> = {}): Item => ({
  ...itemOf(applianceTypes.find((t) => t.id === id) ?? fridge, id), inOutage: true, ...change,
});

describe('consumo de um dia', () => {
  it.each([
    ['geladeira-duplex', 25.15 / 30], ['tv-43', 0.305], ['micro-ondas', 1400 / 3 / 1000], ['lavadora', (0.4 * 3) / 7], ['roteador', 0.24],
  ])('%s', (id, kwh) => {
    expect(dailyKwh(item(id))).toBeCloseTo(kwh, 10);
  });

  it('multiplica pela quantidade, e sem medida do mês usa a potência o dia todo', () => {
    expect(dailyKwh(item('tv-43', { quantity: 3 }))).toBeCloseTo(0.915, 10);
    expect(dailyKwh(item('geladeira-duplex', { energyKwh: null, watts: 50 }))).toBeCloseTo(1.2, 10);
  });

  it('ligado o dia todo vale 24 horas, e as horas guardadas não contam', () => {
    expect(dailyKwh(item('tv-43', { allDay: true }))).toBeCloseTo(1.464, 10);
    expect(dailyKwh(item('roteador', { use: 6 }))).toBeCloseTo(0.24, 10);
  });

  it('geladeira ligada só uma parte do dia gasta a parte dela da etiqueta', () => {
    expect(dailyKwh(item('geladeira-duplex', { allDay: false, use: 12 }))).toBeCloseTo(25.15 / 60, 10);
    expect(dailyKwh(item('geladeira-duplex', { allDay: false, use: 24 }))).toBeCloseTo(25.15 / 30, 10);
  });

  it('a casa comum: 307 kWh por mês', () => {
    expect(totalDailyKwh(commonHouse) * 30).toBeCloseTo(307.38, 2);
  });
});

describe('consumo durante a falta de luz', () => {
  it('casa comum: 1,21 kWh em 4 horas e 1,70 em 6', () => {
    const house = commonHouse;
    expect(outageKwh(house, 4)).toBeCloseTo(1.2077, 4);
    expect(outageKwh(house, 6)).toBeCloseTo(1.7026, 4);
  });

  it('só conta o que foi marcado', () => {
    expect(outageKwh([item('tv-43', { inOutage: false })], 4)).toBe(0);
  });

  it('usa o menor entre as horas da falta e as de uso; a geladeira segue proporcional', () => {
    expect(outageKwh([item('tv-43')], 10)).toBeCloseTo(0.305, 10);
    expect(outageKwh([item('geladeira-duplex')], 12)).toBeCloseTo(25.15 / 60, 10);
    expect(outageKwh([item('micro-ondas')], 4)).toBeCloseTo(1400 / 3 / 1000, 10);
  });

  it('a geladeira que a pessoa desliga à noite não passa das horas dela', () => {
    expect(outageKwh([item('geladeira-duplex', { allDay: false, use: 12 })], 24)).toBeCloseTo(25.15 / 60, 10);
    expect(outageKwh([item('geladeira-duplex', { allDay: false, use: 12 })], 6)).toBeCloseTo(25.15 / 120, 10);
  });

  it('30 horas são um dia inteiro mais 6 horas; ligado 24 horas nunca passa do tempo da falta', () => {
    expect(outageKwh([item('tv-43')], 30)).toBeCloseTo(0.61, 10);
    expect(outageKwh([item('roteador')], 30)).toBeCloseTo(0.3, 10);
  });

  it('lavadora: uma lavagem, até a falta durar mais que o intervalo entre elas', () => {
    expect(outageKwh([item('lavadora')], 4)).toBeCloseTo(0.4, 10);
    expect(outageKwh([item('lavadora')], 24 * 7)).toBeCloseTo(1.2, 10);
  });

  it('nunca diminui quando a falta dura mais', () => {
    const house = commonHouse.map((i) => ({ ...i, inOutage: true }));
    let last = 0;
    for (let hours = 0; hours <= 200; hours += 0.5) {
      const now = outageKwh(house, hours);
      expect(now).toBeGreaterThanOrEqual(last - 1e-9);
      last = now;
    }
  });
});
