/** Chance estimada (de 0 a 1) de pelo menos uma interrupção relevante; nula sem estimativa. */
export interface Chances {
  readonly week: number | null;
  readonly month: number | null;
}
