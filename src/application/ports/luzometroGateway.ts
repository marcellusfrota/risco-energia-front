import type { Meta } from '../../domain/models/meta.ts';
import type { Municipality, MunicipalitySummary } from '../../domain/models/municipality.ts';
import type { Showcase } from '../../domain/models/showcase.ts';
import type { StateOverview } from '../../domain/models/state.ts';

/**
 * Acesso aos dados do Luzômetro. A aplicação usa o adaptador HTTP; os testes, uma porta falsa.
 * Falhas: `DataUnavailableError` (fora do ar) e `NotFoundError` (não existe), de `../errors.ts`.
 */
export interface LuzometroGateway {
  getMeta(signal?: AbortSignal): Promise<Meta>;
  getState(signal?: AbortSignal): Promise<StateOverview>;
  listMunicipalities(signal?: AbortSignal): Promise<MunicipalitySummary[]>;
  getMunicipality(code: string, signal?: AbortSignal): Promise<Municipality>;
  getShowcase(signal?: AbortSignal): Promise<Showcase>;
}
