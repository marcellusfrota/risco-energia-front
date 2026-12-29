// Dados SINTÉTICOS para testar o código. Não são números reais do Distrito Federal; o código do IBGE
// de Brasília é o de verdade.
import { vi } from 'vitest';
import type { LuzometroGateway } from '../application/ports/luzometroGateway.ts';
import type { DistributorList } from '../domain/models/distributorList.ts';
import type { DistributorPage } from '../domain/models/distributorPage.ts';
import type { Meta } from '../domain/models/meta.ts';
import type { Municipality, StateCities } from '../domain/models/municipality.ts';
import type { StateOverview } from '../domain/models/state.ts';
import type { StateRef, StateSummary } from '../domain/models/states.ts';
import { fakeGateway } from './fakeGateway.ts';
import { piratiningaPage } from './fixtures-distributors.ts';
import { neoenergiaBrasiliaTariff } from './fixtures-solar.ts';
import { saoPaulo, spMeta, spState, states } from './fixtures-sp.ts';

const NEOENERGIA = { code: 'neoenergia_brasilia', name: 'Neoenergia Brasília' };

export const dfSummary: StateSummary = {
  code: 'df', abbreviation: 'DF', name: 'Distrito Federal', municipalityCount: 1, dataUntil: '2026-10-31',
};

export const dfMeta: Meta = {
  ...spMeta,
  sheet: {
    start: '2025-11-01', endExclusive: '2026-11-01', label: 'novembro de 2025 a outubro de 2026', withheldLabel: null,
    months: 12, excludedMonths: [], excludedLabel: null, minimumMinutes: 3,
  },
  coverage: { municipalities: 1, circuits: 2, customers: 7000, minCustomersPerCircuit: 50 },
  state: { code: 'df', abbreviation: 'DF', name: 'Distrito Federal' },
  distributors: [{ ...NEOENERGIA, notes: { week: [], month: [] } }],
};

export const brasilia: Municipality = {
  ...saoPaulo,
  code: '5300108',
  name: 'Brasília',
  customers: 7000,
  hours: 5.8,
  interruptions: 3.7,
  position: 1,
  chances: { week: 0.41, month: 0.72 },
  circuits: [
    { code: 'DF01', hidden: false, customers: 4000, hours: 6.4, interruptions: 4.1, relevantDays: 8, chances: { week: 0.44, month: 0.75 } },
    { code: 'DF02', hidden: false, customers: 3000, hours: 5, interruptions: 3.2, relevantDays: 5, chances: { week: 0.37, month: 0.68 } },
  ],
  state: 'df',
  distributors: [NEOENERGIA],
};

const ranked = [{ code: brasilia.code, name: brasilia.name, hours: brasilia.hours }];

/** Como no arquivo real: o estado repete os números da única cidade. */
export const dfState: StateOverview = {
  ...spState,
  code: 'df',
  name: 'Distrito Federal',
  municipalityCount: 1,
  circuitCount: brasilia.circuitCount,
  customers: brasilia.customers,
  hours: brasilia.hours,
  interruptions: brasilia.interruptions,
  medianMunicipalityHours: brasilia.hours,
  chances: brasilia.chances,
  fewestHours: ranked,
  mostHours: ranked,
};

export const dfCities: StateCities = {
  withSheet: [
    {
      code: brasilia.code, name: brasilia.name, customers: brasilia.customers, hours: brasilia.hours, position: 1,
      chances: brasilia.chances, distributors: [NEOENERGIA.code],
    },
  ],
  withoutSheet: [],
};

export const dfDistributors: DistributorList = {
  dataUntil: '2026-10-31',
  items: [{
    ...NEOENERGIA, customers: 7000, circuits: 2, municipalitiesWithSheet: 1, municipalitiesWithoutSheet: 0, tariff: neoenergiaBrasiliaTariff,
  }],
};

export const neoenergiaBrasiliaPage: DistributorPage = {
  ...piratiningaPage,
  ...NEOENERGIA,
  state: 'df',
  header: { circuits: 2, customers: 7000, municipalitiesWithSheet: 1, municipalitiesWithoutSheet: 0, dividedMunicipalities: 0 },
  cities: {
    meanHours: 5.8,
    withSheet: [{ code: brasilia.code, name: brasilia.name, divided: false, hidden: false, hours: 5.8, ratio: 1, band: 'near' }],
    withoutSheet: [],
  },
  dataQuality: {
    ...piratiningaPage.dataQuality,
    byYear: [
      { year: 2025, read: 900, nearDuplicates: 0, withoutSingleCircuit: 9, shortSegments: 90, kept: 801, causesWithoutGroup: 0, repeatedCodes: 0 },
      { year: 2026, read: 1000, nearDuplicates: 10, withoutSingleCircuit: 40, shortSegments: 120, kept: 830, causesWithoutGroup: 0, repeatedCodes: 0 },
    ],
  },
};

/** A porta falsa de sempre, com o Distrito Federal junto. */
export function dfGateway(overrides: Partial<LuzometroGateway> = {}): LuzometroGateway {
  const base = fakeGateway();
  return fakeGateway({
    listStates: vi.fn(() => Promise.resolve([...states, dfSummary])),
    getMeta: vi.fn((uf: string) => (uf === 'df' ? Promise.resolve(dfMeta) : base.getMeta(uf))),
    getState: vi.fn((ref: StateRef) => (ref.code === 'df' ? Promise.resolve(dfState) : base.getState(ref))),
    listMunicipalities: vi.fn((uf: string) => (uf === 'df' ? Promise.resolve(dfCities) : base.listMunicipalities(uf))),
    getMunicipality: vi.fn((code: string) =>
      code === brasilia.code ? Promise.resolve(brasilia) : base.getMunicipality(code),
    ),
    listDistributors: vi.fn((uf: string) => (uf === 'df' ? Promise.resolve(dfDistributors) : base.listDistributors(uf))),
    getDistributor: vi.fn((uf: string, code: string) =>
      uf === 'df' && code === NEOENERGIA.code ? Promise.resolve(neoenergiaBrasiliaPage) : base.getDistributor(uf, code),
    ),
    ...overrides,
  });
}
