/** Preço do kWh residencial de uma distribuidora, em reais e sem impostos, com a vigência (datas ISO). */
export interface Tariff {
  /** O que se paga por kWh vindo da rede. */
  readonly full: number;
  /** O que a energia injetada abate, antes da cobrança pela rede. */
  readonly compensated: number;
  /** A parte da rede da distribuidora: o Fio B. */
  readonly wireB: number;
  readonly validFrom: string;
  readonly validUntil: string;
  /** Último dia em que a ANEEL foi consultada. */
  readonly checkedOn: string;
}
