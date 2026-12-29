import { describe, expect, it } from 'vitest';
import { enelCeTariff, enelSpTariff } from '../../../test/fixtures-solar.ts';
import type { Tariff } from '../../models/tariff.ts';
import { creditYear, sharedEnergyCost } from './creditRules.ts';

const tariff = (full: number, compensated: number, wireB: number): Tariff => ({ ...enelCeTariff, full, compensated, wireB });
/** O que se paga por 100 kWh que vão para a rede e voltam. */
const per100 = (t: Tariff, year: number) => {
  const cost = sharedEnergyCost(t, year);
  return cost === null ? null : Math.round((cost.wire + cost.charge) * 10_000) / 100;
};

describe('custo da energia que vai para a rede e volta', () => {
  it('Enel Ceará: R$ 17,02 em 2026 e R$ 34,38 em 2027', () => {
    expect(per100(enelCeTariff, 2026)).toBe(17.02);
    expect(per100(enelCeTariff, 2027)).toBe(34.38);
  });

  it.each([
    ['Neoenergia Brasília', tariff(0.83429, 0.5057, 0.15179), 9.11, 32.11],
    ['EDP Espírito Santo', tariff(0.84371, 0.54069, 0.20915), 12.55, 35.99],
    ['Santa Maria', tariff(0.82489, 0.52099, 0.22191), 13.31, 35.4],
    ['Enel São Paulo', enelSpTariff, 12.72, 34.46],
    ['EDP São Paulo', tariff(0.80168, 0.51076, 0.18807), 11.28, 33.66],
    ['Elektro', tariff(0.89163, 0.60109, 0.22465), 13.48, 39.73],
    ['CPFL Paulista', tariff(0.73945, 0.49073, 0.20053), 12.03, 33.04],
    ['CPFL Piratininga', tariff(0.75882, 0.47228, 0.1814), 10.88, 31.39],
    ['CPFL Santa Cruz', tariff(0.81258, 0.59183, 0.27285), 16.37, 40.95],
    ['Energisa Sul-Sudeste', tariff(0.81424, 0.52392, 0.20081), 12.05, 34.81],
  ])('%s: %d em 2026 e %d em 2027', (_, t, in2026, in2027) => {
    expect(per100(t, 2026)).toBeCloseTo(in2026, 1);
    expect(per100(t, 2027)).toBeCloseTo(in2027, 1);
  });

  it('2028 cobra 90% do Fio B e usa o último percentual publicado do encargo, com o ano dele', () => {
    const cost = sharedEnergyCost(enelCeTariff, 2028);
    expect(cost?.wire).toBeCloseTo(0.9 * 0.28371, 10);
    expect(cost?.charge).toBeCloseTo(0.529 * (0.46047 - 0.9 * 0.28371), 10);
    expect(cost?.chargeYear).toBe(2027);
  });

  it('antes de 2023 e de 2029 em diante não há conta', () => {
    expect(sharedEnergyCost(enelCeTariff, 2022)).toBeNull();
    expect(sharedEnergyCost(enelCeTariff, 2029)).toBeNull();
  });

  it('o ano da conta: 2027 até o fim de 2027, depois o do aparelho', () => {
    expect([2026, 2027, 2028, 2031].map(creditYear)).toEqual([2027, 2027, 2028, 2031]);
  });
});
