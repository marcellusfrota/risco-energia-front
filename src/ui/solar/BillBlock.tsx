import { useState } from 'react';
import { formatInteger } from '../../domain/format/numbers.ts';
import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import { PRICE } from '../../domain/rules/solar/limits.ts';
import { formatMoney } from '../../domain/rules/solar/numbers.ts';
import type { PriceBasis } from '../../domain/rules/solar/prices.ts';
import type { SolarResult } from '../../domain/rules/solar/result.ts';
import { NO_PRICE, noPriceOf, OWN_PRICE_HELP } from '../../domain/rules/solar/texts.ts';
import { Note } from '../components/text.tsx';
import { NumberField } from './NumberField.tsx';
import { SUBHEADING, TEXT_BUTTON } from './styles.ts';
import type { SolarCityLoad } from './useSolarCity.ts';

/** O que falta para haver um preço; nulo enquanto os dados da cidade não chegam. */
function missingPrice(city: SolarCityLoad): string | null {
  switch (city.status) {
    case 'none':
    case 'unknown':
      return NO_PRICE.city;
    case 'loading':
    case 'error':
      return null;
    case 'ready': {
      const { distributor, choices } = city.data;
      if (distributor !== null) return noPriceOf(distributor.name);
      return choices.length > 0 ? NO_PRICE.distributor : NO_PRICE.unknown;
    }
  }
}

interface Props {
  readonly result: SolarResult;
  readonly price: PriceBasis;
  readonly city: SolarCityLoad;
  readonly ownPrice: number | null;
  readonly dispatch: (action: DraftAction) => void;
}

/** Quanto a casa gasta hoje, sem painéis, com o preço usado e a data dele. */
export function BillBlock({ result: { monthlyKwh, bill }, price, city, ownPrice, dispatch }: Props) {
  const [typing, setTyping] = useState(ownPrice !== null);
  const missing = price.price === null ? missingPrice(city) : null;
  const amounts = bill && [
    { value: formatMoney(bill.month), detail: 'por mês' },
    { value: formatMoney(bill.year), detail: 'por ano' },
    { value: formatMoney(bill.decade), detail: 'em 10 anos, sem contar aumento de tarifa' },
  ];
  return (
    <div className="grid gap-3">
      <h3 className={SUBHEADING}>Hoje, sem painéis</h3>
      <p className="text-rot">
        Consumo: <strong>{`${formatInteger(monthlyKwh)} kWh por mês`}</strong>
      </p>
      {amounts && (
        <ul className="flex flex-wrap gap-x-10 gap-y-3">
          {amounts.map(({ value, detail }) => (
            <li key={detail} className="grid max-w-44">
              <span className="font-title text-[1.75rem] leading-tight font-bold">{value}</span>
              <span className="text-note text-ink-2">{detail}</span>
            </li>
          ))}
        </ul>
      )}
      {price.sentence !== null && <Note>{price.sentence}</Note>}
      {price.warning !== null && <p className="border-l-4 border-sun pl-3 text-note font-bold">{price.warning}</p>}
      {missing !== null && <Note>{missing}</Note>}
      {typing ? (
        <div className="grid gap-1">
          <NumberField
            optional
            label="Preço do kWh na sua conta"
            help={OWN_PRICE_HELP}
            digits={5}
            range={PRICE}
            value={ownPrice}
            onChange={(value) => { dispatch({ type: 'ownPrice', value }); }}
          />
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'ownPrice', value: null });
              setTyping(false);
            }}
            className={TEXT_BUTTON}
          >
            Voltar ao preço da ANEEL
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => { setTyping(true); }} className={TEXT_BUTTON}>
          Usar o preço da minha conta
        </button>
      )}
    </div>
  );
}
