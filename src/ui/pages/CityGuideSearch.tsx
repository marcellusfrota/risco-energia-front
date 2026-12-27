import { useRef } from 'react';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { OUTAGE_SEARCH, OUTAGE_SEARCH_OFF } from '../../domain/rules/outage/texts.ts';
import { Note } from '../components/text.tsx';
import { CitySearch } from '../home/CitySearch.tsx';
import type { Loaded } from './combineQueries.ts';
import type { SearchData } from './useSearchCities.ts';

interface Props {
  readonly search: Loaded<SearchData>;
  readonly onPick: (city: SearchCity) => void;
}

/** Busca da distribuidora pela cidade. Sem a API, só um aviso: a lista das distribuidoras segue na página. */
export function CityGuideSearch({ search, onPick }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  switch (search.status) {
    case 'error':
      return <Note>{OUTAGE_SEARCH_OFF}</Note>;
    case 'loading':
      // A altura da busca, para a lista de baixo não pular quando ela chegar.
      return (
        <div aria-busy="true" className="min-h-[7.75rem]">
          <Note>Carregando a lista de cidades…</Note>
        </div>
      );
    case 'ready':
      return (
        <CitySearch
          label={OUTAGE_SEARCH}
          cities={search.data.cities}
          preferredState={null}
          initialError={null}
          inputRef={inputRef}
          onPick={onPick}
        />
      );
  }
}
