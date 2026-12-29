import type { LuzometroGateway } from '../../application/ports/luzometroGateway.ts';
import type { ApplianceList, ApplianceModelList } from '../../domain/models/appliance.ts';
import type { DistributorList } from '../../domain/models/distributorList.ts';
import type { DistributorPage } from '../../domain/models/distributorPage.ts';
import type { Meta } from '../../domain/models/meta.ts';
import type { Municipality, StateCities } from '../../domain/models/municipality.ts';
import type { Showcase } from '../../domain/models/showcase.ts';
import type { StateOverview } from '../../domain/models/state.ts';
import type { StateRef, StateSummary } from '../../domain/models/states.ts';
import type { HttpClient } from '../http/httpClient.ts';
import type { MetaDto, MunicipalityDto, ShowcaseDto, StateDto } from './dto.ts';
import type { ApplianceListDto, ApplianceModelsDto } from './dtoAppliances.ts';
import type { DistributorListDto, DistributorPageDto } from './dtoDistributors.ts';
import type { StateListDto, StateMunicipalityListDto } from './dtoStates.ts';
import { mapApplianceModels } from './mapAppliances.ts';
import { mapCities } from './mapCities.ts';
import { mapDistributorPage } from './mapDistributorPage.ts';
import { mapDistributorList } from './mapDistributors.ts';
import { mapMeta } from './mapMeta.ts';
import { mapMunicipality, mapState } from './mapPlaces.ts';
import { mapShowcase } from './mapShowcase.ts';

const statePath = (state: string, rest = '') => `/v1/states/${encodeURIComponent(state)}${rest}`;

/** A porta de dados sobre a API HTTP `/v1`, pelas rotas por estado. */
export class ApiLuzometroGateway implements LuzometroGateway {
  readonly #http: HttpClient;
  readonly #apiUrl: string;

  constructor(http: HttpClient, apiUrl: string) {
    this.#http = http;
    this.#apiUrl = apiUrl;
  }

  async listStates(signal?: AbortSignal): Promise<StateSummary[]> {
    const list = await this.#http.getJson<StateListDto>('/v1/states', signal);
    return list.items.map((s) => ({ ...s }));
  }

  async getMeta(state: string, signal?: AbortSignal): Promise<Meta> {
    return mapMeta(await this.#http.getJson<MetaDto>(statePath(state, '/meta'), signal));
  }

  async getState(state: StateRef, signal?: AbortSignal): Promise<StateOverview> {
    return mapState(await this.#http.getJson<StateDto>(statePath(state.code), signal), state);
  }

  async listMunicipalities(state: string, signal?: AbortSignal): Promise<StateCities> {
    const list = await this.#http.getJson<StateMunicipalityListDto>(statePath(state, '/municipalities'), signal);
    return mapCities(list.items, state);
  }

  async getMunicipality(code: string, signal?: AbortSignal): Promise<Municipality> {
    const path = `/v1/municipalities/${encodeURIComponent(code)}`;
    return mapMunicipality(await this.#http.getJson<MunicipalityDto>(path, signal));
  }

  async getShowcase(signal?: AbortSignal): Promise<Showcase> {
    return mapShowcase(await this.#http.getJson<ShowcaseDto>('/v1/showcase', signal), this.#apiUrl);
  }

  async listDistributors(state: string, signal?: AbortSignal): Promise<DistributorList> {
    return mapDistributorList(await this.#http.getJson<DistributorListDto>(statePath(state, '/distributors'), signal));
  }

  async getDistributor(state: string, code: string, signal?: AbortSignal): Promise<DistributorPage> {
    const path = statePath(state, `/distributors/${encodeURIComponent(code)}`);
    return mapDistributorPage(await this.#http.getJson<DistributorPageDto>(path, signal), state);
  }

  async listAppliances(signal?: AbortSignal): Promise<ApplianceList> {
    return this.#http.getJson<ApplianceListDto>('/v1/appliances', signal);
  }

  async listApplianceModels(group: string, signal?: AbortSignal): Promise<ApplianceModelList> {
    const path = `/v1/appliances/${encodeURIComponent(group)}/models`;
    return mapApplianceModels(await this.#http.getJson<ApplianceModelsDto>(path, signal));
  }
}
