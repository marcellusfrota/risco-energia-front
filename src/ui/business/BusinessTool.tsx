import { useState } from 'react';
import { BUSINESS_SEARCH } from '../../domain/rules/business/texts.ts';
import type { SearchCity } from '../../domain/rules/citySearch.ts';
import { RetryButton } from '../components/RetryButton.tsx';
import { Note } from '../components/text.tsx';
import { useOnline } from '../hooks/useOnline.ts';
import { useSearchCities } from '../pages/useSearchCities.ts';
import { BusinessForm, type BusinessQuestion } from './BusinessForm.tsx';
import { BusinessResult } from './BusinessResult.tsx';

function Calculator({ cities }: { cities: readonly SearchCity[] }) {
  /** O que a pessoa pediu; nulo enquanto ela preenche. O número muda a cada pedido, e o resultado recebe o foco de novo. */
  const [asked, setAsked] = useState<{ readonly question: BusinessQuestion | null; readonly count: number }>({ question: null, count: 0 });
  return (
    <>
      {/* A lista de cidades abre por cima do que vem depois. */}
      <div className="relative z-10 min-w-0 rounded-card bg-white p-[min(1.25rem,5vw)] wrap-anywhere">
        <div className="@container">
          <BusinessForm
            cities={cities}
            onEdit={() => { setAsked(({ count }) => ({ question: null, count })); }}
            onAsk={(question) => { setAsked(({ count }) => ({ question, count: count + 1 })); }}
          />
        </div>
      </div>
      {asked.question !== null && <BusinessResult key={asked.count} question={asked.question} />}
    </>
  );
}

/** As perguntas sobre o negócio e a conta. Nada do que a pessoa digita sai da página nem fica guardado. */
export function BusinessTool() {
  const search = useSearchCities();
  const online = useOnline();
  switch (search.status) {
    case 'loading':
      // Perto da altura das perguntas, para o que vem abaixo não pular.
      return <div aria-busy="true" className="min-h-[18rem]"><Note>Carregando a lista de cidades…</Note></div>;
    case 'error':
      if (!online) return <Note>{BUSINESS_SEARCH.offline}</Note>;
      return (
        <div className="grid justify-items-start gap-3">
          <Note>{BUSINESS_SEARCH.off}</Note>
          <RetryButton onRetry={search.retry} />
        </div>
      );
    case 'ready':
      return <Calculator cities={search.data.cities} />;
  }
}
