import type { Chances } from './chances.ts';
import type { DistributorRef } from './distributors.ts';
import type { MonthHours } from './monthlyHours.ts';
import type { PlaceBase } from './place.ts';
import type { Sun } from './sun.ts';
import type { CityWithoutSheet } from './withoutSheet.ts';
import type { YearComparison } from './yearComparison.ts';

/** Circuito oculto (`hidden`): poucos consumidores, só o código, sem números (LGPD). */
export interface Circuit {
  readonly code: string;
  readonly hidden: boolean;
  readonly customers: number | null;
  readonly hours: number | null;
  readonly interruptions: number | null;
  readonly relevantDays: number | null;
  readonly chances: Chances;
}

export interface Municipality extends PlaceBase {
  readonly kind: 'municipality';
  /** Posição no estado, de 1 (mais horas) até o número de cidades com ficha. */
  readonly position: number;
  readonly circuits: readonly Circuit[];
  /** Sigla do estado em minúsculas. */
  readonly state: string;
  readonly distributors: readonly DistributorRef[];
  /** As horas em dois anos; nula onde eles não são comparáveis e nos dados anteriores a ela. */
  readonly yearComparison: YearComparison | null;
  /** As horas da ficha, mês a mês e em ordem; nulas nos dados anteriores a elas. */
  readonly monthlyHours: readonly MonthHours[] | null;
}

/** Linha da lista de cidades (busca, régua e tabela). */
export interface MunicipalitySummary {
  readonly code: string;
  readonly name: string;
  readonly customers: number;
  readonly hours: number | null;
  readonly position: number;
  readonly chances: Chances;
  /** Códigos das distribuidoras que atendem a cidade. */
  readonly distributors: readonly string[];
  /** Ausente ou nulo enquanto a publicação não o trouxer. */
  readonly sun?: Sun | null;
}

/** Cidades de um estado: as com ficha (busca, régua, tabela, mapa) e as sem ficha, com o motivo. */
export interface StateCities {
  readonly withSheet: readonly MunicipalitySummary[];
  readonly withoutSheet: readonly CityWithoutSheet[];
}
