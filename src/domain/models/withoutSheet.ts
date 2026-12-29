import type { Sun } from './sun.ts';

export type WithoutSheetReason = 'served_by_neighbors' | 'incomplete_data' | 'no_records';

/** Cidade do estado sem ficha própria: o nome, as distribuidoras (códigos) e o motivo. */
export interface CityWithoutSheet {
  readonly code: string;
  readonly name: string;
  /** Sigla do estado em minúsculas. */
  readonly state: string;
  readonly distributors: readonly string[];
  readonly reason: WithoutSheetReason;
  /** Só na lista de cidades do estado, e quando a publicação o traz. */
  readonly sun?: Sun | null;
}
