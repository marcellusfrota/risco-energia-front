import { SUN_TAX_HASH } from '../addresses.ts';
import { TO_SUN_TAX } from '../sunTax/texts.ts';
import type { SectionLink } from '../textSection.ts';
import type { Item } from './items.ts';
import type { PriceSource } from './prices.ts';
import type { Mode } from './settings.ts';

export interface Warning {
  readonly id: 'approximate' | 'billStays' | 'withoutTaxes' | 'motor';
  readonly text: string;
  /** Onde saber mais; só na tela. */
  readonly link?: SectionLink;
}

const TEXTS: Readonly<Record<Warning['id'], string>> = {
  approximate: 'Valor aproximado, de acordo com a lista que você cadastrou. Não substitui o projeto de um profissional.',
  billStays: 'A conta não zera. Existe um valor mínimo, e a energia que vai para a rede e volta paga pelo uso dela.',
  withoutTaxes: 'O preço da ANEEL vem sem impostos, bandeira e iluminação pública. A sua conta costuma vir mais cara.',
  motor:
    'Aparelho com motor puxa bem mais energia por um instante, ao ligar. Confirme com o instalador se o inversor aguenta.',
};

const LINKS: Readonly<Partial<Record<Warning['id'], SectionLink>>> = {
  billStays: { href: SUN_TAX_HASH, text: TO_SUN_TAX },
};

interface Terms {
  readonly mode: Mode;
  readonly items: readonly Item[];
  readonly priceSource: PriceSource | null;
}

/** Os avisos que acompanham o resultado, na tela e no papel. */
export function warnings({ mode, items, priceSource }: Terms): readonly Warning[] {
  const motor = items.some((item) => item.motor && (mode === 'offGrid' || item.inOutage));
  const shown: readonly (Warning['id'] | false)[] = [
    'approximate',
    mode === 'grid' && 'billStays',
    priceSource === 'aneel' && 'withoutTaxes',
    motor && 'motor',
  ];
  return shown.flatMap((id) => {
    if (id === false) return [];
    const link = LINKS[id];
    return [{ id, text: TEXTS[id], ...(link && { link }) }];
  });
}
