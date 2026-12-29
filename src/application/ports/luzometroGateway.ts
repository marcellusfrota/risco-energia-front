import type { ApplianceList, ApplianceModelList } from '../../domain/models/appliance.ts';
import type { DistributorList } from '../../domain/models/distributorList.ts';
import type { DistributorPage } from '../../domain/models/distributorPage.ts';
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
  /** As distribuidoras do estado; `NotFoundError` enquanto o estado não tem as páginas publicadas. */
  listDistributors(state: string, signal?: AbortSignal): Promise<DistributorList>;
  /** A página de uma distribuidora (`code` no formato da API, `enel_sp`). */
  getDistributor(state: string, code: string, signal?: AbortSignal): Promise<DistributorPage>;
  /** Os tipos de aparelho da calculadora de energia solar. */
  listAppliances(signal?: AbortSignal): Promise<ApplianceList>;
  /** Os modelos medidos de um grupo (`geladeira`), milhares em alguns: só quando a pessoa pede. */
  listApplianceModels(group: string, signal?: AbortSignal): Promise<ApplianceModelList>;
}
