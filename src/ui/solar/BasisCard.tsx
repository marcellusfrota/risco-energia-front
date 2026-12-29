import { keepUnits } from '../../domain/format/text.ts';
import type { PriceBasis } from '../../domain/rules/solar/prices.ts';
import { Icon } from '../components/Icon.tsx';

interface Props {
  readonly price: PriceBasis;
  /** Quanto tempo a luz costuma faltar e a bateria que isso pede. */
  readonly outage: string | null;
}

const LINE = 'flex items-start gap-3';
const ICON = 'size-6 text-data';

/** De onde saem os números do resultado: o preço usado, com a data, e o tempo sem luz da cidade. */
export function BasisCard({ price, outage }: Props) {
  if (price.sentence === null && outage === null) return null;
  return (
    <ul aria-label="Preço e tempo sem luz usados na conta" className="grid gap-4 rounded-card border border-line bg-paper p-[min(1.25rem,5vw)] text-rot">
      {price.sentence !== null && (
        <li className={LINE}>
          <Icon name="moedas" className={ICON} />
          <div className="grid min-w-0 gap-2">
            <p>{keepUnits(price.sentence)}</p>
            {price.warning !== null && <p className="border-l-4 border-sun pl-3 font-bold">{price.warning}</p>}
          </div>
        </li>
      )}
      {outage !== null && (
        <li className={LINE}>
          <Icon name="relogio" className={ICON} />
          <p className="min-w-0">{keepUnits(outage)}</p>
        </li>
      )}
    </ul>
  );
}
