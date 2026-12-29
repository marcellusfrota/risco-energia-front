import { formatInteger } from '../../domain/format/numbers.ts';
import { keepUnits } from '../../domain/format/text.ts';
import type { DraftAction } from '../../domain/rules/solar/draftActions.ts';
import { billAmounts } from '../../domain/rules/solar/facts.ts';
import type { PriceBasis } from '../../domain/rules/solar/prices.ts';
import type { SolarResult } from '../../domain/rules/solar/result.ts';
import { NO_PRICE, noPriceOf } from '../../domain/rules/solar/texts.ts';
import { Note } from '../components/text.tsx';
import { AmountCards } from './AmountCards.tsx';
import { OwnPrice } from './OwnPrice.tsx';
import { OUTLINE_BUTTON, SUBHEADING } from './styles.ts';
import type { SolarCityLoad } from './useSolarCity.ts';

/** O que falta para haver um preço. */
interface MissingPrice {
  readonly text: string;
  /** O que fazer no passo da cidade, quando é lá que se resolve. */
  readonly action?: string;
}

/** Nulo enquanto os dados da cidade não chegam. */
function missingPrice(city: SolarCityLoad): MissingPrice | null {
  switch (city.status) {
    case 'none':
    case 'unknown':
      return { text: NO_PRICE.city, action: 'Escolher a cidade' };
    case 'loading':
    case 'error':
      return null;
    case 'ready': {
      const { distributor, choices } = city.data;
      if (distributor !== null) return { text: noPriceOf(distributor.name) };
      return choices.length > 0 ? { text: NO_PRICE.distributor, action: 'Escolher a distribuidora' } : { text: NO_PRICE.unknown };
    }
  }
}

interface Props {
  readonly result: SolarResult;
  readonly price: PriceBasis;
  readonly city: SolarCityLoad;
  readonly ownPrice: number | null;
  readonly dispatch: (action: DraftAction) => void;
  readonly onChooseCity: () => void;
}

/** Quanto a casa gasta hoje, sem painéis, com o preço usado e a data dele. */
export function BillBlock({ result: { monthlyKwh, bill }, price, city, ownPrice, dispatch, onChooseCity }: Props) {
  const missing = price.price === null ? missingPrice(city) : null;
  return (
    <div className="grid gap-3">
      <h3 className={SUBHEADING}>Hoje, sem energia solar</h3>
      <p className="text-rot">
        Consumo: <strong>{`${formatInteger(monthlyKwh)} kWh por mês`}</strong>
      </p>
      <AmountCards amounts={billAmounts(bill)} />
      {price.sentence !== null && <Note>{keepUnits(price.sentence)}</Note>}
      {price.warning !== null && <p className="border-l-4 border-sun pl-3 text-note font-bold">{price.warning}</p>}
      {missing !== null && <Note>{missing.text}</Note>}
      {missing?.action !== undefined && (
        <button type="button" onClick={onChooseCity} className={`${OUTLINE_BUTTON} justify-self-start`}>{missing.action}</button>
      )}
      <OwnPrice value={ownPrice} dispatch={dispatch} />
    </div>
  );
}
