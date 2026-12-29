import { vi } from 'vitest';
import { NotFoundError } from '../application/errors.ts';
import type { LuzometroGateway } from '../application/ports/luzometroGateway.ts';
import type { DistributorList } from '../domain/models/distributorList.ts';
import type { DistributorPage } from '../domain/models/distributorPage.ts';
import type { Meta } from '../domain/models/meta.ts';
import type { StateCities } from '../domain/models/municipality.ts';
import type { StateOverview } from '../domain/models/state.ts';
import type { StateRef } from '../domain/models/states.ts';
import { ceDistributors, enelCePage, piratiningaPage, spDistributors } from './fixtures-distributors.ts';
import { appliances, fridgeModels } from './fixtures-solar.ts';
import { ceCities, fortaleza, meta, showcase, state } from './fixtures.ts';
import { cacapava, saoPaulo, spCities, spMeta, spState, states } from './fixtures-sp.ts';

interface StateData {
  readonly meta: Meta;
  readonly state: StateOverview;
  readonly cities: StateCities;
}

const BY_STATE: Readonly<Record<string, StateData>> = {
  ce: { meta, state, cities: ceCities },
  sp: { meta: spMeta, state: spState, cities: spCities },
};

const MUNICIPALITIES = [fortaleza, saoPaulo, cacapava];

const DISTRIBUTORS: Readonly<Record<string, { list: DistributorList; pages: readonly DistributorPage[] }>> = {
  ce: { list: ceDistributors, pages: [enelCePage] },
  sp: { list: spDistributors, pages: [piratiningaPage, { ...piratiningaPage, code: 'enel_sp', name: 'Enel SP' }] },
};

function distributorsOf(uf: string) {
  const data = DISTRIBUTORS[uf];
  return data ? Promise.resolve(data) : Promise.reject(new NotFoundError('Não achamos as distribuidoras desse estado.'));
}

function dataOf(uf: string): Promise<StateData> {
  const data = BY_STATE[uf];
  return data ? Promise.resolve(data) : Promise.reject(new NotFoundError('Não achamos esse estado.'));
}

/** Porta falsa com os dados SINTÉTICOS do Ceará e de São Paulo (e das distribuidoras); cada método pode ser trocado. */
export function fakeGateway(overrides: Partial<LuzometroGateway> = {}): LuzometroGateway {
  return {
    listStates: vi.fn(() => Promise.resolve(states)),
    getMeta: vi.fn((uf: string) => dataOf(uf).then((d) => d.meta)),
    getState: vi.fn((ref: StateRef) => dataOf(ref.code).then((d) => d.state)),
    listMunicipalities: vi.fn((uf: string) => dataOf(uf).then((d) => d.cities)),
    getMunicipality: vi.fn((code: string) => {
      const found = MUNICIPALITIES.find((m) => m.code === code);
      return found ? Promise.resolve(found) : Promise.reject(new NotFoundError('Não achamos esse município.'));
    }),
    getShowcase: vi.fn(() => Promise.resolve(showcase)),
    listDistributors: vi.fn((uf: string) => distributorsOf(uf).then((d) => d.list)),
    getDistributor: vi.fn((uf: string, code: string) =>
      distributorsOf(uf).then((d) => {
        const found = d.pages.find((p) => p.code === code);
        return found ?? Promise.reject(new NotFoundError('Não achamos essa distribuidora.'));
      }),
    ),
    listAppliances: vi.fn(() => Promise.resolve(appliances)),
    listApplianceModels: vi.fn((group: string) =>
      group === fridgeModels.group ? Promise.resolve(fridgeModels) : Promise.reject(new NotFoundError('Não achamos esse grupo.')),
    ),
    ...overrides,
  };
}
