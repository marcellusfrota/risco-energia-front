import type { Chances } from './chances.ts';
import type { PlaceBase } from './place.ts';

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
  /** Posição no estado, de 1 (mais horas) até o número de cidades com dados. */
  readonly position: number;
  readonly circuits: readonly Circuit[];
}

/** Linha da lista de cidades (busca, régua e tabela). */
export interface MunicipalitySummary {
  readonly code: string;
  readonly name: string;
  readonly customers: number;
  readonly hours: number | null;
  readonly position: number;
  readonly chances: Chances;
}
