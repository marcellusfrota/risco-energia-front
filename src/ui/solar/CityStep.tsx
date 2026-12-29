import { useEffect, useRef, useState } from 'react';
import { CITY_LEAD, CITY_SEARCH, CITY_TITLE } from '../../domain/rules/solar/texts.ts';
import { Note } from '../components/text.tsx';
import { CityLookup } from '../pages/CityLookup.tsx';
import { useSearchCities } from '../pages/useSearchCities.ts';
import { DistributorSelect } from './DistributorSelect.tsx';
import { CARD, HEADING, TEXT_BUTTON } from './styles.ts';
import type { SolarCityLoad } from './useSolarCity.ts';

interface Props {
  readonly load: SolarCityLoad;
  readonly onCity: (code: string) => void;
  readonly onDistributor: (code: string) => void;
}

/** A cidade da conta: a busca do site e, depois de escolhida, o nome dela com o botão de trocar. */
export function CityStep({ load, onCity, onDistributor }: Props) {
  const search = useSearchCities();
  const [changing, setChanging] = useState(false);
  const changeRef = useRef<HTMLButtonElement>(null);
  const justPicked = useRef(false);
  const chosen = load.status !== 'none' && load.status !== 'unknown' && !changing;

  // A busca some ao escolher: o foco vai para o botão que ficou no lugar dela.
  useEffect(() => {
    if (!chosen || !justPicked.current) return;
    justPicked.current = false;
    changeRef.current?.focus();
  }, [chosen]);

  return (
    <section aria-labelledby="titulo-cidade" className={CARD}>
      <div className="grid gap-1">
        <h2 id="titulo-cidade" className={HEADING}>{CITY_TITLE}</h2>
        <Note>{CITY_LEAD}</Note>
      </div>
      {chosen ? (
        <div className="flex flex-wrap items-center gap-x-6">
          <p className="font-title text-[1.5rem] font-semibold">{load.status === 'ready' ? load.data.label : 'Cidade escolhida'}</p>
          <button ref={changeRef} type="button" onClick={() => { setChanging(true); }} className={TEXT_BUTTON}>
            Trocar cidade
          </button>
        </div>
      ) : (
        <CityLookup
          search={search}
          texts={CITY_SEARCH}
          takeFocus={changing}
          onPick={(city) => {
            justPicked.current = true;
            setChanging(false);
            onCity(city.code);
          }}
        />
      )}
      {chosen && load.status === 'ready' && load.data.choices.length > 1 && (
        <DistributorSelect choices={load.data.choices} value={load.data.distributor?.code ?? null} onChange={onDistributor} />
      )}
    </section>
  );
}
