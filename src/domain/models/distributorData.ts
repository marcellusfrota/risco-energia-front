/** Quanto confiar nos dados abertos da distribuidora e como o modelo foi no teste final. */

/** Os registros de um ano: lidos = quase repetidos + sem circuito único + curtos + mantidos. */
export interface YearQuality {
  readonly year: number;
  readonly read: number;
  readonly nearDuplicates: number;
  readonly withoutSingleCircuit: number;
  /** Abaixo da duração mínima; nulo onde não há corte. */
  readonly shortSegments: number | null;
  readonly kept: number;
  readonly causesWithoutGroup: number | null;
  readonly repeatedCodes: number | null;
}

/** Registros em que o município informado bate com o do circuito. */
export interface MunicipalityAccuracy {
  readonly year: number;
  readonly hits: number;
  readonly total: number;
}

export interface DataQuality {
  /** Último dia publicado (ISO). */
  readonly dataUntil: string;
  /** Dia em que o arquivo da ANEEL foi baixado (ISO). */
  readonly snapshot: string | null;
  /** "AAAA-MM". */
  readonly lastPublishedMonth: string | null;
  readonly delayDays: number | null;
  /** Meses sem dado desde 2018 (ISO, dia 1). */
  readonly missingMonths: readonly string[];
  readonly byYear: readonly YearQuality[];
  readonly municipalityAccuracy: MunicipalityAccuracy | null;
}

/** Um critério do teste final, com o limite e se ficou dentro dele. */
export interface Criterion {
  readonly criterion: string;
  readonly value: number;
  readonly limit: number;
  readonly within: boolean;
}

export interface ModelCheck {
  readonly week: readonly Criterion[];
  readonly month: readonly Criterion[];
}
