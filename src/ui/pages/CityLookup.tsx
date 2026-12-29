import { useEffect, useRef } from 'react';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { RetryButton } from '../components/RetryButton.tsx';
import { Note } from '../components/text.tsx';
import { CitySearch } from '../home/CitySearch.tsx';
import { useOnline } from '../hooks/useOnline.ts';
import type { Loaded } from './combineQueries.ts';
import type { SearchData } from './useSearchCities.ts';

interface Props {
  readonly search: Loaded<SearchData>;
  /** O nome do campo e os avisos de quando a busca não funciona: API fora do ar e sem internet. */
  readonly texts: { readonly label: string; readonly off: string; readonly offline: string };
  /** Por que a pessoa caiu aqui (cidade desconhecida no endereço); o campo já vem com o foco. */
  readonly initialError?: string | null;
  /** A pessoa pediu para trocar de cidade: o campo recebe o foco. */
  readonly takeFocus?: boolean;
  readonly onPick: (city: SearchCity) => void;
}

/**
 * Busca de cidade das páginas de apoio. Sem a API, um aviso e o botão de tentar de novo; sem internet, só
 * o aviso, porque ela volta sozinha.
 */
export function CityLookup({ search, texts, initialError = null, takeFocus = false, onPick }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const online = useOnline();
  const ready = search.status === 'ready';

  useEffect(() => {
    if (ready && (initialError !== null || takeFocus)) inputRef.current?.focus();
  }, [ready, initialError, takeFocus]);

  switch (search.status) {
    case 'error':
      if (!online) return <Note>{texts.offline}</Note>;
      return (
        <div className="grid justify-items-start gap-3">
          <Note>{texts.off}</Note>
          <RetryButton onRetry={search.retry} />
        </div>
      );
    case 'loading':
      // A altura da busca, para o que vem abaixo não pular quando ela chegar.
      return (
        <div aria-busy="true" className="min-h-[7.75rem]">
          <Note>Carregando a lista de cidades…</Note>
        </div>
      );
    case 'ready':
      return (
        <CitySearch
          label={texts.label}
          cities={search.data.cities}
          preferredState={null}
          initialError={initialError}
          inputRef={inputRef}
          onPick={onPick}
        />
      );
  }
}
