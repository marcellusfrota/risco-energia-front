/** Quanto tempo a luz demora para voltar num lugar. Cada queda pesa pelos consumidores que ela atingiu. */
export interface OutageDuration {
  /** Interrupções contadas no período da ficha. */
  readonly records: number;
  /** Parcelas que voltaram em até 1 hora, de 1 a 4, de 4 a 8 e em mais de 8 horas. */
  readonly bandShares: readonly number[];
  /** Em até quantos minutos voltaram 9 de cada 10. */
  readonly coversNinetyPercentMinutes: number;
  /** Parcela que veio do dia mais pesado do período. */
  readonly worstDayShare: number;
}
