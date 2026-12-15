import { useMunicipalities, useShowcase } from '../../application/queries/queries.ts';
import type { MunicipalitySummary } from '../../domain/models/municipality.ts';
import { HOME_TITLE, useDocumentTitle } from '../hooks/useDocumentTitle.ts';
import { combine, optionalShowcase } from './combineQueries.ts';
import { Main } from '../layout/Main.tsx';
import { ErrorState } from './ErrorState.tsx';
import { HomeContent } from './HomeContent.tsx';
import { LoadingState } from './LoadingState.tsx';

export interface HomePageProps {
  readonly errorMessage: string | null;
  readonly focusSearch: boolean;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Tela inicial: escolha do estado e busca da cidade. Os números do estado ficam na página dele (#m=ce). */
export function HomePage(props: HomePageProps) {
  useDocumentTitle(HOME_TITLE);
  const loaded = combine<[MunicipalitySummary[]]>(useMunicipalities());
  const showcase = optionalShowcase(useShowcase());

  if (loaded.status === 'error') {
    return (
      <Main>
        <ErrorState onRetry={loaded.retry} />
      </Main>
    );
  }
  if (loaded.status === 'loading' || !showcase) {
    return (
      <Main>
        <LoadingState />
      </Main>
    );
  }
  const [municipalities] = loaded.data;
  return (
    <Main>
      <HomeContent
        {...props}
        municipalities={municipalities}
        showcase={showcase}
      />
    </Main>
  );
}
