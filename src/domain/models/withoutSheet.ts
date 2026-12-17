export type WithoutSheetReason = 'served_by_neighbors' | 'incomplete_data' | 'no_records';

/** Cidade do estado sem ficha própria: o nome, as distribuidoras (códigos) e o motivo. */
export interface CityWithoutSheet {
  readonly code: string;
  readonly name: string;
  /** Sigla do estado em minúsculas. */
  readonly state: string;
  readonly distributors: readonly string[];
  readonly reason: WithoutSheetReason;
}
