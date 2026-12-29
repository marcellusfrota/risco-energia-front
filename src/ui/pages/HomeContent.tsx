import { useEffect, useRef, useState } from 'react';
import { chosenState, statesByName } from '../../domain/models/stateChoice.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { soleCityNote } from '../../domain/rules/soleCity.ts';
import { AssistantNews } from '../home/AssistantNews.tsx';
import { CitySearch } from '../home/CitySearch.tsx';
import { InstallInvite } from '../home/InstallInvite.tsx';
import { StateHistoryLink } from '../home/StateHistoryLink.tsx';
import { StateSelect } from '../home/StateSelect.tsx';
import { ToolsPanel } from '../home/ToolsPanel.tsx';
import type { HomePageProps } from './HomePage.tsx';
import type { SearchData } from './useSearchCities.ts';

type Props = HomePageProps & SearchData;

const SOLE_CITY_NOTE_ID = 'nota-cidade-unica';

const openCity = (city: SearchCity) => {
  window.location.hash = placeHash(city.code);
};

export function HomeContent({ errorMessage, focusSearch, moveFocus, navigationId, ...data }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const choices = statesByName(data.states);
  const chosen = chosenState(choices, picked);
  const soleCity = (chosen && data.soleCities.get(chosen.code)) ?? null;
  const searchRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Como a v1: topo da página; foco na busca (#busca ou erro) ou no título depois de navegar.
  useEffect(() => {
    window.scrollTo(0, 0);
    if (focusSearch || errorMessage) searchRef.current?.focus();
    else if (moveFocus) titleRef.current?.focus();
  }, [navigationId, focusSearch, errorMessage, moveFocus]);

  return (
    <section
      id="tela-inicio"
      aria-labelledby="titulo-inicio"
      className="relative grid min-h-svh items-start bg-paper px-page pt-[calc(var(--bar-height)+2rem)] pb-12"
    >
      <div className="mx-auto grid w-full max-w-[46rem] grid-cols-1 gap-6">
        <h1
          id="titulo-inicio"
          ref={titleRef}
          tabIndex={-1}
          className="font-title text-hero font-semibold tracking-[-0.02em] text-balance"
        >
          Como é a energia na sua cidade?
        </h1>
        {chosen && <StateSelect choices={choices} value={chosen.code} onChange={setPicked} />}
        {chosen && soleCity !== null ? (
          <p id={SOLE_CITY_NOTE_ID} className="text-rot">{soleCityNote(chosen.code)}</p>
        ) : (
          <CitySearch
            key={navigationId}
            label="Escolha sua cidade ou veja o histórico do estado"
            cities={data.cities}
            preferredState={chosen?.code ?? null}
            initialError={errorMessage}
            inputRef={searchRef}
            onPick={openCity}
          />
        )}
        {chosen && (
          <div>
            <StateHistoryLink state={chosen} soleCity={soleCity} noteId={SOLE_CITY_NOTE_ID} />
          </div>
        )}
        <ToolsPanel />
        <AssistantNews />
        <InstallInvite />
      </div>
    </section>
  );
}
