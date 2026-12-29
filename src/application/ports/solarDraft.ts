/**
 * Onde a lista da calculadora fica guardada, só no aparelho da pessoa. Nunca levanta erro: sem lugar para guardar,
 * a calculadora funciona do mesmo jeito e só esquece a lista ao fechar. `load` devolve o que achou, sem conferir.
 */
export interface SolarDraftStore {
  readonly load: () => unknown;
  readonly save: (draft: unknown) => void;
  readonly clear: () => void;
}
