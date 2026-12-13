import { useEffect, useRef } from 'react';
import type { Meta } from '../../domain/models/meta.ts';
import type { MunicipalitySummary } from '../../domain/models/municipality.ts';
import { STATE_CODE } from '../../domain/models/place.ts';
import type { Showcase } from '../../domain/models/showcase.ts';
import type { StateOverview } from '../../domain/models/state.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { privacyText } from '../../domain/rules/privacy.ts';
import { Icon } from '../components/Icon.tsx';
import { CitySearch } from '../home/CitySearch.tsx';
import { HomeNotice } from '../home/HomeNotice.tsx';
import { StateCards } from '../home/StateCards.tsx';
import type { HomePageProps } from './HomePage.tsx';

interface Props extends HomePageProps {
  readonly meta: Meta;
  readonly state: StateOverview;
  readonly municipalities: readonly MunicipalitySummary[];
  readonly showcase: Showcase;
}

export function HomeContent({ errorMessage, focusSearch, moveFocus, navigationId, ...data }: Props) {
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
      className="relative grid min-h-svh snap-start items-center bg-paper px-page py-12"
    >
      <div className="mx-auto grid w-full max-w-[46rem] gap-6">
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
        <p className="max-w-[36rem] text-ink-2">
          Por enquanto, o Luzômetro cobre <strong className="text-ink">só as cidades do Ceará</strong>. A ideia
          é incluir outros estados no futuro.
        </p>
        <CitySearch
          key={navigationId}
          municipalities={data.municipalities}
          initialError={errorMessage}
          inputRef={searchRef}
        />
        <h2 className="mt-4 text-rot font-bold">No Ceará</h2>
        <StateCards state={data.state} monthLabel={data.meta.forecast.monthLabel} />
        <a
          href={placeHash(STATE_CODE)}
          className="inline-flex min-h-[3.25rem] items-center gap-[0.6rem] justify-self-start rounded-[0.9rem] border-2 border-data bg-white px-6 font-bold text-data no-underline hover:bg-data hover:text-white"
        >
          Ver histórico do Ceará<span aria-hidden="true">→</span>
        </a>
        <HomeNotice privacy={privacy} />
      </div>
    </section>
  );
}
