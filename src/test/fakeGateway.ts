import { vi } from 'vitest';
import { NotFoundError } from '../application/errors.ts';
import type { LuzometroGateway } from '../application/ports/luzometroGateway.ts';
import { fortaleza, meta, municipalities, showcase, state } from './fixtures.ts';

/** Porta falsa com os dados sintéticos de `fixtures.ts`; cada método pode ser trocado. */
export function fakeGateway(overrides: Partial<LuzometroGateway> = {}): LuzometroGateway {
  return {
    getMeta: vi.fn(() => Promise.resolve(meta)),
    getState: vi.fn(() => Promise.resolve(state)),
    listMunicipalities: vi.fn(() => Promise.resolve(municipalities)),
    getMunicipality: vi.fn((code: string) =>
      code === fortaleza.code
        ? Promise.resolve(fortaleza)
        : Promise.reject(new NotFoundError('Não achamos esse município.')),
    ),
    getShowcase: vi.fn(() => Promise.resolve(showcase)),
    ...overrides,
  };
}
