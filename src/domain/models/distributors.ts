export interface DistributorRef {
  readonly code: string;
  readonly name: string;
}

/** Critério do teste final fora do limite que o projeto usa (`roc_auc`, `ece`), com o valor medido. */
export interface DistributorNote {
  readonly criterion: string;
  readonly value: number;
  readonly limit: number;
}

export interface Distributor extends DistributorRef {
  readonly notes: {
    readonly week: readonly DistributorNote[];
    readonly month: readonly DistributorNote[];
  };
}
