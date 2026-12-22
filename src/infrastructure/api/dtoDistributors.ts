/**
 * Respostas das rotas das distribuidoras, espelho dos esquemas `distributors.py` e
 * `distributor_page.py` da API.
 */
import type { WithoutSheetReason } from '../../domain/models/withoutSheet.ts';
import type {
  DataQualityDto,
  DistributorCharacterDto,
  DistributorSeriesDto,
  HorizonModelDto,
} from './dtoDistributorSeries.ts';

/** `GET /v1/states/{uf}/distributors`. */
export interface DistributorListDto {
  readonly dataUntil: string;
  readonly items: readonly {
    readonly code: string;
    readonly name: string;
    readonly customers: number;
    readonly circuits: number;
    readonly municipalitiesWithSheet: number;
    readonly municipalitiesWithoutSheet: number;
  }[];
}

export interface DistributorCityDto {
  readonly code: string;
  readonly name: string;
  readonly divided: boolean;
  readonly hidden: boolean;
  readonly hours: number | null;
  readonly ratio: number | null;
  readonly band: 'below' | 'near' | 'above' | null;
}

export interface DistributorCitiesDto {
  readonly meanHours: number | null;
  readonly withSheet: readonly DistributorCityDto[];
  readonly withoutSheet: readonly { readonly code: string; readonly name: string; readonly reason: WithoutSheetReason }[];
}

/** `GET /v1/states/{uf}/distributors/{code}`. */
export interface DistributorPageDto {
  readonly code: string;
  readonly name: string;
  readonly header: {
    readonly circuits: number;
    readonly customers: number;
    readonly municipalitiesWithSheet: number;
    readonly municipalitiesWithoutSheet: number;
    readonly dividedMunicipalities: number;
  };
  readonly series: DistributorSeriesDto;
  readonly character: DistributorCharacterDto;
  readonly cities: DistributorCitiesDto;
  readonly dataQuality: DataQualityDto;
  readonly model: { readonly week: HorizonModelDto; readonly month: HorizonModelDto };
}
