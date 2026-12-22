import type { DataQuality, ModelCheck } from './distributorData.ts';
import type { DistributorCharacter, DistributorSeries } from './distributorSeries.ts';
import type { CityWithoutSheet } from './withoutSheet.ts';

/** Faixa da cidade em relação à média da distribuidora: < 0,8; de 0,8 a 1,25; > 1,25. */
export type CityBand = 'below' | 'near' | 'above';

/**
 * Cidade com ficha atendida pela distribuidora. As horas contam só os circuitos dela. Linha
 * oculta (`hidden`): poucos consumidores desta distribuidora, só o nome, sem números.
 */
export interface DistributorCity {
  readonly code: string;
  readonly name: string;
  /** Também atendida por outra distribuidora. */
  readonly divided: boolean;
  readonly hidden: boolean;
  readonly hours: number | null;
  /** Horas da cidade sobre a média da distribuidora. */
  readonly ratio: number | null;
  readonly band: CityBand | null;
}

export interface DistributorCities {
  readonly meanHours: number | null;
  readonly withSheet: readonly DistributorCity[];
  readonly withoutSheet: readonly CityWithoutSheet[];
}

/** Circuitos e consumidores na BDGD de 2025; cidades atendidas. */
export interface DistributorHeader {
  readonly circuits: number;
  readonly customers: number;
  readonly municipalitiesWithSheet: number;
  readonly municipalitiesWithoutSheet: number;
  readonly dividedMunicipalities: number;
}

/** A página de uma distribuidora, do estado `state` (sigla em minúsculas). */
export interface DistributorPage {
  readonly code: string;
  readonly name: string;
  readonly state: string;
  readonly header: DistributorHeader;
  readonly series: DistributorSeries;
  readonly character: DistributorCharacter;
  readonly cities: DistributorCities;
  readonly dataQuality: DataQuality;
  readonly model: ModelCheck;
}
