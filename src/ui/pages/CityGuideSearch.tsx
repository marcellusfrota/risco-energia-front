import { useRef } from 'react';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { OUTAGE_SEARCH, OUTAGE_SEARCH_OFF, OUTAGE_SEARCH_OFFLINE } from '../../domain/rules/outage/texts.ts';
import { RetryButton } from '../components/RetryButton.tsx';
import { Note } from '../components/text.tsx';
import { CitySearch } from '../home/CitySearch.tsx';
import { useOnline } from '../hooks/useOnline.ts';
import type { Loaded } from './combineQueries.ts';
import type { SearchData } from './useSearchCities.ts';

interface Props {
  readonly search: Loaded<SearchData>;
  readonly onPick: (city: SearchCity) => void;
}

/**
 * Busca da distribuidora pela cidade. Sem a API, um aviso e o botão de tentar de novo; sem internet, só o
 * aviso, porque ela volta sozinha. A lista das distribuidoras segue na página.
 */
export function CityGuideSearch({ search, onPick }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const online = useOnline();
  switch (search.status) {
    case 'error':
      if (!online) return <Note>{OUTAGE_SEARCH_OFFLINE}</Note>;
      return (
        <div className="grid justify-items-start gap-3">
          <Note>{OUTAGE_SEARCH_OFF}</Note>
          <RetryButton onRetry={search.retry} />
        </div>
      );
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
