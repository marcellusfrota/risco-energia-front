/** Entre as quedas que já duram um certo tempo, quantas ainda continuam mais adiante. */
export interface RestorationCurve {
  readonly stepMinutes: number;
  /** Parcela das quedas que passa de cada passo, a partir do começo da queda: começa em 1 e nunca sobe. */
  readonly stillOut: readonly number[];
}
