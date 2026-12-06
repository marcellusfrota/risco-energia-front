import { useMeta, useMunicipalities, useShowcase, useStateOverview } from '../../application/queries/queries.ts';
import type { Meta } from '../../domain/models/meta.ts';
import type { MunicipalitySummary } from '../../domain/models/municipality.ts';
import type { StateOverview } from '../../domain/models/state.ts';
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

/** Tela inicial: busca da cidade e os números do Ceará. */
export function HomePage(props: HomePageProps) {
  useDocumentTitle(HOME_TITLE);
  const loaded = combine<[Meta, StateOverview, MunicipalitySummary[]]>(
    useMeta(),
    useStateOverview(),
    useMunicipalities(),
  );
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
  const [meta, state, municipalities] = loaded.data;
  return (
    <Main>
      <HomeContent
        {...props}
        meta={meta}
        state={state}
        municipalities={municipalities}
        showcase={showcase}
      />
    </Main>
  );
}
