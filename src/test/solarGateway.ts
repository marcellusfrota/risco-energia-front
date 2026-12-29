// A porta falsa de sempre, com o preço do kWh e o sol das cidades, para as telas da calculadora.
import { vi } from 'vitest';
import type { LuzometroGateway } from '../application/ports/luzometroGateway.ts';
import type { DistributorList } from '../domain/models/distributorList.ts';
import type { StateCities } from '../domain/models/municipality.ts';
import type { Sun } from '../domain/models/sun.ts';
import type { Tariff } from '../domain/models/tariff.ts';
import { fakeGateway } from './fakeGateway.ts';
import { ceDistributors, spDistributors } from './fixtures-distributors.ts';
import { enelCeTariff, enelSpTariff, fortalezaSun, saoPauloSun } from './fixtures-solar.ts';
import { ceCities } from './fixtures.ts';
import { spCities } from './fixtures-sp.ts';

const sunny = ({ withSheet, withoutSheet }: StateCities, sun: Sun): StateCities => ({
  withSheet: withSheet.map((city) => ({ ...city, sun })),
  withoutSheet: withoutSheet.map((city) => ({ ...city, sun })),
});

export const priced = (list: DistributorList, tariffs: Readonly<Record<string, Tariff>>): DistributorList => ({
  ...list,
  items: list.items.map((item) => ({ ...item, tariff: tariffs[item.code] ?? null })),
});

const piratiningaTariff: Tariff = { ...enelSpTariff, full: 0.75882, compensated: 0.47228, wireB: 0.1814, validFrom: '2026-10-23' };

const sp = sunny(spCities, saoPauloSun);
const CITIES: Readonly<Record<string, StateCities>> = {
  ce: sunny(ceCities, fortalezaSun),
  // São Paulo, aqui, tem duas distribuidoras, para testar a escolha.
  sp: { ...sp, withSheet: sp.withSheet.map((c) => (c.code === '3550308' ? { ...c, distributors: ['enel_sp', 'cpfl_piratininga'] } : c)) },
};

const DISTRIBUTORS: Readonly<Record<string, DistributorList>> = {
  ce: priced(ceDistributors, { enel_ce: enelCeTariff }),
  sp: priced(spDistributors, { enel_sp: enelSpTariff, cpfl_piratininga: piratiningaTariff }),
};

export function solarGateway(overrides: Partial<LuzometroGateway> = {}): LuzometroGateway {
  const base = fakeGateway();
  return fakeGateway({
    listMunicipalities: vi.fn((uf: string) => {
      const cities = CITIES[uf];
      return cities ? Promise.resolve(cities) : base.listMunicipalities(uf);
    }),
    listDistributors: vi.fn((uf: string) => {
      const list = DISTRIBUTORS[uf];
      return list ? Promise.resolve(list) : base.listDistributors(uf);
    }),
    ...overrides,
  });
}
