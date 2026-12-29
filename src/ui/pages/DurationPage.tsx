import { UNKNOWN_CITY } from '../../domain/rules/citySearch.ts';
import { soleCity } from '../../domain/rules/soleCity.ts';
import type { AnswerFocus } from '../duration/DurationAnswer.tsx';
import { CityDuration } from '../duration/CityDuration.tsx';
import { CityWithoutSheetDuration } from '../duration/CityWithoutSheetDuration.tsx';
import { PlainPage } from '../layout/PlainPage.tsx';
import { DurationChoice } from './DurationChoice.tsx';
import { ErrorState } from './ErrorState.tsx';
import { LoadingState } from './LoadingState.tsx';
import { usePlaceBase } from './usePlaceBase.ts';

/** O resultado de uma cidade, com as mesmas telas de espera e de erro das páginas de cidade. */
function CityResult({ code, ...focus }: AnswerFocus & { readonly code: string }) {
  const load = usePlaceBase(code);
  switch (load.status) {
    case 'loading':
      return <PlainPage><LoadingState /></PlainPage>;
    case 'error':
      return <PlainPage><ErrorState onRetry={load.retry} /></PlainPage>;
    case 'withoutSheet':
      return <CityWithoutSheetDuration {...load.data} {...focus} />;
    case 'unknown':
      return <DurationChoice errorMessage={UNKNOWN_CITY} {...focus} />;
    case 'ready': {
      const { place, meta, state, cities } = load.data;
      // O endereço é de cidade: a sigla de um estado não abre nada aqui.
      if (place.kind === 'state') return <DurationChoice errorMessage={UNKNOWN_CITY} {...focus} />;
      return <CityDuration meta={meta} city={place} state={state} sole={soleCity(cities) !== null} {...focus} />;
    }
  }
}

interface Props extends AnswerFocus {
  /** Cidade do endereço (`#cidade=`); nula na escolha. */
  readonly code: string | null;
}

/** Quanto tempo a luz demora para voltar: a escolha da cidade e o resultado de cada uma. Sem publicidade. */
export function DurationPage({ code, ...focus }: Props) {
  if (code === null) return <DurationChoice key={focus.navigationId} errorMessage={null} {...focus} />;
  return <CityResult key={code} code={code} {...focus} />;
}
