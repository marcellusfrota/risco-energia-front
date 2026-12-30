/**
 * Lembra um código, só no aparelho da pessoa. Nunca levanta erro: sem lugar para guardar, a página pergunta de novo.
 * `load` devolve o código como foi guardado, sem conferir se ele ainda existe.
 */
export interface RememberedCode {
  readonly load: () => string | null;
  readonly save: (code: string) => void;
}

/** O que "Estou sem luz" lembra de uma vez para a outra. */
export interface OutageMemory {
  /** A distribuidora que a pessoa abriu por último. */
  readonly distributor: RememberedCode;
  /** A cidade da última chance que ela viu. */
  readonly city: RememberedCode;
}
