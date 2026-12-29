import type { Tariff } from './tariff.ts';

/** Uma distribuidora na listagem do estado: o tamanho dela e o preço do kWh, sem número de desempenho. */
export interface DistributorSummary {
  readonly code: string;
  readonly name: string;
  readonly customers: number;
  readonly circuits: number;
  readonly municipalitiesWithSheet: number;
  readonly municipalitiesWithoutSheet: number;
  /** Ausente ou nulo enquanto a publicação não o trouxer. */
  readonly tariff?: Tariff | null;
}

/** As distribuidoras de um estado, em ordem alfabética, e o último dia publicado (ISO). */
export interface DistributorList {
  readonly dataUntil: string;
  readonly items: readonly DistributorSummary[];
}
