import { useState } from 'react';
import { reportHash } from '../../domain/rules/addresses.ts';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { REPORT_SEARCH } from '../../domain/rules/report/texts.ts';
import { RetryButton } from '../components/RetryButton.tsx';
import { Note } from '../components/text.tsx';
import { useOnline } from '../hooks/useOnline.ts';
import type { Loaded } from '../pages/combineQueries.ts';
import type { SearchData } from '../pages/useSearchCities.ts';
import { ReportForm } from './ReportForm.tsx';
import { ReportResult } from './ReportResult.tsx';

interface Props {
  /** A cidade do endereço; nula na escolha. */
  readonly code: string | null;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

function Chooser({ cities, code, moveFocus, navigationId }: Props & { readonly cities: readonly SearchCity[] }) {
  /** Em que navegação a pessoa mexeu no campo: a folha dela sai da tela e do papel. */
  const [editedAt, setEditedAt] = useState<number | null>(null);
  /** Cresce quando a pessoa pede de novo a mesma cidade: o endereço não muda, e a folha recebe o foco assim mesmo. */
  const [repeats, setRepeats] = useState(0);
  const city = cities.find((c) => c.code === code);
  const ask = (asked: SearchCity) => {
    if (asked.code !== code) {
      window.location.hash = reportHash(asked.code);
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
          <ReportForm cities={cities} code={code} onEdit={() => { setEditedAt(navigationId); }} onAsk={ask} />
        </div>
      </div>
      {city !== undefined && editedAt !== navigationId && (
        <ReportResult key={`${navigationId}-${repeats}`} city={city} moveFocus={moveFocus || repeats > 0} />
      )}
    </>
  );
}

/** A escolha da cidade e a folha dela. A cidade fica no endereço, que dá para mandar a outra pessoa. */
export function ReportTool({ search, ...props }: Props & { readonly search: Loaded<SearchData> }) {
  const online = useOnline();
  switch (search.status) {
    case 'loading':
      // Perto da altura da escolha, para o que vem abaixo não pular.
      return <div aria-busy="true" className="min-h-[7.75rem]"><Note>Carregando a lista de cidades…</Note></div>;
    case 'error':
      if (!online) return <Note>{REPORT_SEARCH.offline}</Note>;
      return (
        <div className="grid justify-items-start gap-3">
          <Note>{REPORT_SEARCH.off}</Note>
          <RetryButton onRetry={search.retry} />
        </div>
      );
    case 'ready':
      return <Chooser cities={search.data.cities} {...props} />;
  }
}
