/**
 * Respostas da página da distribuidora (`GET /v1/states/{uf}/distributors/{code}`), espelho dos
 * esquemas `distributor_series.py` e `distributor_data.py` da API. Datas em ISO.
 */

export interface ExclusionSharesDto {
  readonly notExcluded: number;
  readonly criticalDay: number;
  readonly emergency: number;
  readonly externalOrigin: number;
  readonly other: number;
}

export interface YearPointDto {
  readonly year: number;
  readonly hours: number | null;
  readonly interruptions: number | null;
  readonly missingMonths: readonly string[];
  readonly worstDaysShare: number | null;
  readonly exclusions: ExclusionSharesDto | null;
}

export interface PeriodValuesDto {
  readonly hours: number | null;
  readonly interruptions: number | null;
  readonly exclusions: ExclusionSharesDto | null;
}

export interface RecentComparisonDto {
  readonly year: number;
  readonly label: string;
  readonly monthsOut: readonly number[];
  readonly current: PeriodValuesDto;
  readonly previousYear: number;
  readonly previous: PeriodValuesDto;
}

export interface DistributorSeriesDto {
  readonly years: readonly YearPointDto[];
  readonly recent: RecentComparisonDto | null;
}

export interface DistributorCharacterDto {
  readonly periodLabel: string;
  readonly duration: { readonly medianMinutes: number; readonly shareOver4h: number; readonly shareOver24h: number } | null;
  readonly worstDays: {
    readonly share: number;
    readonly days: readonly { readonly day: string; readonly share: number }[];
  } | null;
  readonly plannedShare: number | null;
  readonly startHourShares: readonly number[] | null;
}

export interface YearQualityDto {
  readonly year: number;
  readonly read: number;
  readonly nearDuplicates: number;
  readonly withoutSingleCircuit: number;
  /** Chegou com o Espírito Santo e o Distrito Federal (2026-12-28); a API anterior não o envia. */
  readonly shortSegments?: number | null;
  readonly kept: number;
  readonly causesWithoutGroup: number | null;
  readonly repeatedCodes: number | null;
}

export interface DataQualityDto {
  readonly dataUntil: string;
  readonly snapshot: string | null;
  readonly lastPublishedMonth: string | null;
  readonly delayDays: number | null;
  readonly missingMonths: readonly string[];
  readonly byYear: readonly YearQualityDto[];
  readonly municipalityAccuracy: { readonly year: number; readonly hits: number; readonly total: number } | null;
}

export interface CriterionDto {
  readonly criterion: string;
  readonly value: number;
  readonly limit: number;
  readonly within: boolean;
}

/** Um horizonte do teste final: o modelo (código interno, que a tela não mostra) e os critérios. */
export interface HorizonModelDto {
  readonly model: string;
  readonly criteria: readonly CriterionDto[];
}
