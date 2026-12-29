import { useEffect, useRef, useState } from 'react';
import type { Showcase } from '../../domain/models/showcase.ts';
import { chosenState, statesByName } from '../../domain/models/stateChoice.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { privacyText } from '../../domain/rules/privacy/notice.ts';
import { soleCityNote } from '../../domain/rules/soleCity.ts';
import { Icon } from '../components/Icon.tsx';
import { DurationButton } from '../duration/DurationButton.tsx';
import { AssistantNews } from '../home/AssistantNews.tsx';
import { CitySearch } from '../home/CitySearch.tsx';
import { HomeNotice } from '../home/HomeNotice.tsx';
import { InstallInvite } from '../home/InstallInvite.tsx';
import { OutageButton } from '../home/OutageButton.tsx';
import { StateHistoryLink } from '../home/StateHistoryLink.tsx';
import { StateSelect } from '../home/StateSelect.tsx';
import type { HomePageProps } from './HomePage.tsx';
import type { SearchData } from './useSearchCities.ts';

interface Props extends HomePageProps, SearchData {
  readonly showcase: Showcase;
}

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

  const privacy = privacyText(data.showcase.products.length > 0, data.showcase.advertiserFormUrl !== null);
  return (
    <section
      id="tela-inicio"
      aria-labelledby="titulo-inicio"
      className="relative grid min-h-svh items-center bg-paper px-page py-12"
    >
      <div className="mx-auto grid w-full max-w-[46rem] grid-cols-1 gap-6">
        <p className="grid gap-[0.15rem]">
          <span className="font-title text-brand font-bold tracking-[-0.02em] after:mt-[0.35rem] after:block after:h-[0.35rem] after:w-14 after:rounded-full after:bg-sun after:content-['']">
            <span className="inline-flex items-center gap-[0.3em]">
              <Icon name="lampada" className="size-[0.9em]" />
              Luzômetro
            </span>
          </span>
          <span className="text-rot text-ink-2">a energia da sua cidade, mês a mês</span>
        </p>
        <h1
          id="titulo-inicio"
          ref={titleRef}
          tabIndex={-1}
          className="mt-4 font-title text-hero font-semibold tracking-[-0.02em] text-balance"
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
        <div className="flex flex-wrap gap-3">
          {chosen && <StateHistoryLink state={chosen} soleCity={soleCity} noteId={SOLE_CITY_NOTE_ID} />}
          <OutageButton />
          <DurationButton />
        </div>
        <AssistantNews />
        <InstallInvite />
        <HomeNotice privacy={privacy} />
      </div>
    </section>
  );
}
