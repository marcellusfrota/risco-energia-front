import { NO_SYSTEM } from '../../domain/rules/solar/texts.ts';
import { Note } from '../components/text.tsx';
import { OUTLINE_BUTTON } from './styles.ts';
import type { SolarCityLoad } from './useSolarCity.ts';

interface Props {
  readonly city: SolarCityLoad;
  /** Sem preço, o aviso do gasto já pede a cidade. */
  readonly priced: boolean;
  readonly onChooseCity: () => void;
}

/** Por que o tamanho do sistema não aparece. */
export function MissingSystem({ city, priced, onChooseCity }: Props) {
  if (city.status === 'ready') return <Note>{NO_SYSTEM.sun}</Note>;
  if (!priced || (city.status !== 'none' && city.status !== 'unknown')) return null;
  return (
    <div className="grid justify-items-start gap-3">
      <Note>{NO_SYSTEM.city}</Note>
      <button type="button" onClick={onChooseCity} className={OUTLINE_BUTTON}>Escolher a cidade</button>
    </div>
  );
}
