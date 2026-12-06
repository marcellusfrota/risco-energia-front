import type { LuzometroGateway } from '../../application/ports/luzometroGateway.ts';
import type { Meta } from '../../domain/models/meta.ts';
import type { Municipality, MunicipalitySummary } from '../../domain/models/municipality.ts';
import type { Showcase } from '../../domain/models/showcase.ts';
import type { StateOverview } from '../../domain/models/state.ts';
import type { HttpClient } from '../http/httpClient.ts';
import type { MetaDto, MunicipalityDto, MunicipalityListDto, ShowcaseDto, StateDto } from './dto.ts';
import { mapMeta } from './mapMeta.ts';
import { mapMunicipality, mapMunicipalitySummary, mapState } from './mapPlaces.ts';
import { mapShowcase } from './mapShowcase.ts';

/** A porta de dados sobre a API HTTP `/v1`. */
export class ApiLuzometroGateway implements LuzometroGateway {
  readonly #http: HttpClient;
  readonly #apiUrl: string;

  constructor(http: HttpClient, apiUrl: string) {
    this.#http = http;
    this.#apiUrl = apiUrl;
  }

  async getMeta(signal?: AbortSignal): Promise<Meta> {
    return mapMeta(await this.#http.getJson<MetaDto>('/v1/meta', signal));
  }

  async getState(signal?: AbortSignal): Promise<StateOverview> {
    return mapState(await this.#http.getJson<StateDto>('/v1/state', signal));
  }

  async listMunicipalities(signal?: AbortSignal): Promise<MunicipalitySummary[]> {
    const list = await this.#http.getJson<MunicipalityListDto>('/v1/municipalities', signal);
    return list.items.map(mapMunicipalitySummary);
  }

  async getMunicipality(code: string, signal?: AbortSignal): Promise<Municipality> {
    const path = `/v1/municipalities/${encodeURIComponent(code)}`;
    return mapMunicipality(await this.#http.getJson<MunicipalityDto>(path, signal));
  }

  async getShowcase(signal?: AbortSignal): Promise<Showcase> {
    return mapShowcase(await this.#http.getJson<ShowcaseDto>('/v1/showcase', signal), this.#apiUrl);
  }
}
