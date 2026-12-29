import { describe, expect, it } from 'vitest';
import { applianceTypes, enelCeTariff, fortalezaSun, fridge } from '../../../test/fixtures-solar.ts';
import { commonHouse } from './house.ts';
import { itemOf } from './items.ts';
import { type SolarInput, solarResult } from './result.ts';
import { DEFAULT_SETTINGS } from './settings.ts';

const input: SolarInput = {
  items: commonHouse(applianceTypes), sun: fortalezaSun, price: enelCeTariff.full, tariff: enelCeTariff, outageHours: 4,
  settings: DEFAULT_SETTINGS, year: 2027,
};

describe('resultado', () => {
  it('casa comum em Fortaleza, com a rede da rua', () => {
    const result = solarResult(input);
    expect(result?.monthlyKwh).toBeCloseTo(307.38, 2);
    expect(result?.bill?.month).toBeCloseTo(215.7, 1);
    const system = result?.system;
    if (system?.kind !== 'grid') throw new Error('esperava o sistema com a rede');
    expect(system.panels.count).toBe(5);
    expect(system.inverterKw).toBe(2.1);
    expect(system.battery).toMatchObject({ units: 1 });
    expect(system.battery?.capacityKwh).toBeCloseTo(1.884, 3);
    expect(system.battery?.hours).toBeCloseTo(25.57, 1);
    expect(system.bill?.high).toBeCloseTo(105.68, 1);
  });

  it('a mesma casa sem a rede da rua', () => {
    const system = solarResult({ ...input, settings: { ...DEFAULT_SETTINGS, mode: 'offGrid' } })?.system;
    if (system?.kind !== 'offGrid') throw new Error('esperava o sistema sem a rede');
    expect([system.panels.count, system.battery.units, system.inverterKw]).toEqual([8, 8, 4.1]);
    expect(system.daysWithoutSun).toBeCloseTo(2.44, 2);
  });

  it('nada marcado: sem bateria', () => {
    const system = solarResult({ ...input, items: input.items.map((i) => ({ ...i, inOutage: false })) })?.system;
    expect(system?.battery).toBeNull();
  });

  it('lista vazia, ou com tudo em zero: sem resultado', () => {
    expect(solarResult({ ...input, items: [] })).toBeNull();
    expect(solarResult({ ...input, items: [{ ...itemOf(fridge, 'a'), usage: 'hours', use: 0, energyKwh: null }] })).toBeNull();
  });

  it('sem cidade: só o consumo; sem preço: sem dinheiro', () => {
    const noCity = solarResult({ ...input, sun: null, price: null, tariff: null });
    expect(noCity?.monthlyKwh).toBeCloseTo(307.38, 2);
    expect([noCity?.bill, noCity?.system]).toEqual([null, null]);
    const noPrice = solarResult({ ...input, price: null, tariff: null });
    expect(noPrice?.bill).toBeNull();
    expect(noPrice?.system).not.toBeNull();
  });

  it('consumo até o mínimo avisa e não mostra a conta com painéis', () => {
    const small = solarResult({ ...input, items: [itemOf(fridge, 'a')] });
    expect(small?.belowMinimum).toBe(true);
    if (small?.system?.kind !== 'grid') throw new Error('esperava o sistema com a rede');
    expect(small.system.bill).toBeNull();
  });
});
