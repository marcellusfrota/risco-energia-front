/** Horas por consumidor em `year` e no ano anterior, nos mesmos meses. Só existe onde os dois anos são comparáveis. */
export interface YearComparison {
  readonly year: number;
  /** "janeiro a outubro". */
  readonly label: string;
  /** Meses de fora dos dois anos (1 a 12). */
  readonly monthsOut: readonly number[];
  readonly hours: number;
  readonly previousHours: number;
}
