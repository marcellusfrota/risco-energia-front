import { formatDate } from '../../format/dates.ts';
import { formatMoney } from '../../format/numbers.ts';
import type { Tariff } from '../../models/tariff.ts';

/** De onde veio o preço: da ANEEL ou da conta da pessoa. */
export type PriceSource = 'aneel' | 'own';

export interface PriceBasis {
  /** Reais por kWh; nulo sem distribuidora escolhida ou sem preço publicado. */
  readonly price: number | null;
  readonly source: PriceSource | null;
  readonly sentence: string | null;
  /** O preço venceu e o novo ainda não veio. */
  readonly warning: string | null;
}

const NO_PRICE: PriceBasis = { price: null, source: null, sentence: null, warning: null };

interface Known {
  readonly own: number | null;
  readonly distributor: { readonly name: string; readonly tariff?: Tariff | null } | null;
}

/** O preço usado na conta, com a origem e a data; `today` é o dia no aparelho, em ISO. */
export function priceBasis({ own, distributor }: Known, today: string): PriceBasis {
  if (own !== null) {
    return { price: own, source: 'own', sentence: `Preço usado: ${formatMoney(own, 2)} por kWh, da sua conta.`, warning: null };
  }
  const tariff = distributor?.tariff ?? null;
  if (distributor === null || tariff === null) return NO_PRICE;
  const { full, validFrom, validUntil, checkedOn } = tariff;
  return {
    price: full,
    source: 'aneel',
    sentence:
      `Preço usado: ${formatMoney(full, 2)} por kWh, sem impostos, da ${distributor.name}, em vigor desde ${formatDate(validFrom)}. ` +
      `Conferido na ANEEL em ${formatDate(checkedOn)}.`,
    warning: validUntil < today ? `Este preço valia até ${formatDate(validUntil)}, e o novo ainda não chegou aqui.` : null,
  };
}
