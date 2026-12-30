import { useMemo, useState } from 'react';
import { compareHash } from '../../domain/rules/addresses.ts';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { choiceOf, type CityPair } from '../../domain/rules/compare/choice.ts';
import { COMPARE_SEARCH } from '../../domain/rules/compare/texts.ts';
import { RetryButton } from '../components/RetryButton.tsx';
import { Note } from '../components/text.tsx';
import { useOnline } from '../hooks/useOnline.ts';
import type { Loaded } from '../pages/combineQueries.ts';
import type { SearchData } from '../pages/useSearchCities.ts';
import { CompareForm } from './CompareForm.tsx';
import { CompareResult } from './CompareResult.tsx';

interface Props {
  /** Os códigos do endereço; nulos na escolha. */
  readonly first: string | null;
  readonly second: string | null;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

function Chooser({ cities, first, second, moveFocus, navigationId }: Props & { readonly cities: readonly SearchCity[] }) {
  /** Em que navegação a pessoa mexeu num campo: o resultado dela sai da tela. */
  const [editedAt, setEditedAt] = useState<number | null>(null);
  /** Cresce quando a pessoa pede de novo as mesmas cidades: o endereço não muda, e o resultado recebe o foco assim mesmo. */
  const [repeats, setRepeats] = useState(0);
  const address = useMemo(() => choiceOf(cities, first, second), [cities, first, second]);
  const ask = (asked: CityPair) => {
    if (asked.first.code !== first || asked.second.code !== second) {
      window.location.hash = compareHash(asked.first.code, asked.second.code);
      return;
    }
    setEditedAt(null);
    setRepeats((count) => count + 1);
  };
  return (
    <>
      {/* A lista de cidades abre por cima do que vem depois. */}
      <div className="relative z-10 min-w-0 rounded-card bg-white p-[min(1.25rem,5vw)] wrap-anywhere">
        <div className="@container">
          <CompareForm
            cities={cities}
            codes={[first, second]}
            address={address}
            onEdit={() => { setEditedAt(navigationId); }}
            onAsk={ask}
          />
        </div>
      </div>
      {address.pair !== null && editedAt !== navigationId && (
        <CompareResult key={`${navigationId}-${repeats}`} pair={address.pair} moveFocus={moveFocus || repeats > 0} />
      )}
    </>
  );
}

/** A escolha das duas cidades e a comparação. As cidades ficam no endereço, que dá para mandar a outra pessoa. */
export function CompareTool({ search, ...props }: Props & { readonly search: Loaded<SearchData> }) {
  const online = useOnline();
  switch (search.status) {
    case 'loading':
      // Perto da altura da escolha, para o que vem abaixo não pular.
      return <div aria-busy="true" className="min-h-[7.75rem]"><Note>Carregando a lista de cidades…</Note></div>;
    case 'error':
      if (!online) return <Note>{COMPARE_SEARCH.offline}</Note>;
      return (
        <div className="grid justify-items-start gap-3">
          <Note>{COMPARE_SEARCH.off}</Note>
          <RetryButton onRetry={search.retry} />
        </div>
      );
    case 'ready':
      return <Chooser cities={search.data.cities} {...props} />;
  }
}
