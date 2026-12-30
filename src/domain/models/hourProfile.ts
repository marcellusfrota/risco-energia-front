/** 24 números por tipo de dia; `weekday` é um dia útil médio. A semana soma 1, com ele contado cinco vezes. */
export interface DayTable {
  readonly weekday: readonly number[];
  readonly saturday: readonly number[];
  readonly sunday: readonly number[];
}

/** Em que horas da semana falta luz no estado. Cada queda pesa pelos consumidores que ela atingiu. */
export interface HourProfile {
  /** Parcela do tempo sem luz de cada hora. */
  readonly hours: DayTable;
  /** Parcela das quedas que começam em cada hora. */
  readonly outages: DayTable;
}
