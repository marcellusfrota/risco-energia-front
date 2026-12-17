import { vi } from 'vitest';
import { NotFoundError } from '../application/errors.ts';
import type { LuzometroGateway } from '../application/ports/luzometroGateway.ts';
import type { Meta } from '../domain/models/meta.ts';
import type { StateCities } from '../domain/models/municipality.ts';
import type { StateOverview } from '../domain/models/state.ts';
import type { StateRef } from '../domain/models/states.ts';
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

function dataOf(uf: string): Promise<StateData> {
  const data = BY_STATE[uf];
  return data ? Promise.resolve(data) : Promise.reject(new NotFoundError('Não achamos esse estado.'));
}

/** Porta falsa com os dados SINTÉTICOS do Ceará e de São Paulo; cada método pode ser trocado. */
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
    ...overrides,
  };
}
