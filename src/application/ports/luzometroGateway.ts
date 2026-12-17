import type { Meta } from '../../domain/models/meta.ts';
import type { Municipality, StateCities } from '../../domain/models/municipality.ts';
import type { Showcase } from '../../domain/models/showcase.ts';
import type { StateOverview } from '../../domain/models/state.ts';
import type { StateRef, StateSummary } from '../../domain/models/states.ts';

/**
 * Acesso aos dados do Luzômetro, por estado (sigla em minúsculas). A aplicação usa o adaptador
 * HTTP; os testes, uma porta falsa. Falhas: `DataUnavailableError` (fora do ar) e `NotFoundError`
 * (não existe), de `../errors.ts`.
 */
export interface LuzometroGateway {
  listStates(signal?: AbortSignal): Promise<StateSummary[]>;
  getMeta(state: string, signal?: AbortSignal): Promise<Meta>;
  getState(state: StateRef, signal?: AbortSignal): Promise<StateOverview>;
  listMunicipalities(state: string, signal?: AbortSignal): Promise<StateCities>;
  getMunicipality(code: string, signal?: AbortSignal): Promise<Municipality>;
  getShowcase(signal?: AbortSignal): Promise<Showcase>;
}
