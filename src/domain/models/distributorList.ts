/** Uma distribuidora na listagem do estado: o tamanho dela, sem número de desempenho. */
export interface DistributorSummary {
  readonly code: string;
  readonly name: string;
  readonly customers: number;
  readonly circuits: number;
  readonly municipalitiesWithSheet: number;
  readonly municipalitiesWithoutSheet: number;
}

/** As distribuidoras de um estado, em ordem alfabética, e o último dia publicado (ISO). */
export interface DistributorList {
  readonly dataUntil: string;
  readonly items: readonly DistributorSummary[];
}
