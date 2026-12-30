/**
 * Lembra, só no aparelho da pessoa, a distribuidora que ela abriu em "Estou sem luz". Nunca levanta erro: sem lugar para
 * guardar, a página pergunta de novo. `load` devolve o código como foi guardado, sem conferir se ele ainda existe.
 */
export interface LastDistributorStore {
  readonly load: () => string | null;
  readonly save: (code: string) => void;
}
