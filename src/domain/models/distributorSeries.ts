/**
 * A distribuidora ao longo dos anos e o caráter das interrupções dela. Os números contam todos os
 * trechos não programados da distribuidora, sem os quase-duplicados, sobre os consumidores dela na
 * BDGD de 2025. Datas em ISO (`AAAA-MM-DD`).
 */

/** Parcelas das horas por motivo de expurgo declarado pela distribuidora; somam 1. */
export interface ExclusionShares {
  readonly notExcluded: number;
  readonly criticalDay: number;
  readonly emergency: number;
  readonly externalOrigin: number;
  readonly other: number;
}

/** Um ano civil. `missingMonths`: meses sem dado, que ficam fora da conta, sem nada no lugar. */
export interface YearPoint {
  readonly year: number;
  readonly hours: number | null;
  readonly interruptions: number | null;
  readonly missingMonths: readonly string[];
  /** Parte das horas do ano que caiu nos 10 piores dias. */
  readonly worstDaysShare: number | null;
  readonly exclusions: ExclusionShares | null;
}

export interface PeriodValues {
  readonly hours: number | null;
  readonly interruptions: number | null;
  readonly exclusions: ExclusionShares | null;
}

/** O ano corrente, de janeiro ao último mês publicado, ao lado dos mesmos meses do ano anterior. */
export interface RecentComparison {
  readonly year: number;
  /** "janeiro a outubro". */
  readonly label: string;
  /** Meses de fora da conta (1 a 12). */
  readonly monthsOut: readonly number[];
  readonly current: PeriodValues;
  readonly previousYear: number;
  readonly previous: PeriodValues;
}

export interface DistributorSeries {
  readonly years: readonly YearPoint[];
  readonly recent: RecentComparison | null;
}

/** Duração ponderada pelos consumidores atingidos. */
export interface DurationProfile {
  readonly medianMinutes: number;
  readonly shareOver4h: number;
  readonly shareOver24h: number;
}

export interface WorstDay {
  readonly day: string;
  readonly share: number;
}

/** Os 10 dias com mais horas sem energia e a parte das horas do período que caiu neles. */
export interface WorstDays {
  readonly share: number;
  readonly days: readonly WorstDay[];
}

/** Como são as interrupções, nos 12 meses da ficha (`periodLabel`). */
export interface DistributorCharacter {
  readonly periodLabel: string;
  readonly duration: DurationProfile | null;
  readonly worstDays: WorstDays | null;
  /** Parte das horas que veio de desligamentos programados. */
  readonly plannedShare: number | null;
  /** 24 parcelas, da 0h às 23h, ponderadas pelos consumidores atingidos. */
  readonly startHourShares: readonly number[] | null;
}
