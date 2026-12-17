import { useMunicipalities, useShowcase } from '../../application/queries/queries.ts';
import type { StateCities } from '../../domain/models/municipality.ts';
import { STATE_CODE } from '../../domain/models/place.ts';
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
  const loaded = combine<[StateCities]>(useMunicipalities(STATE_CODE));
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
  const [cities] = loaded.data;
  return (
    <Main>
      <HomeContent
        {...props}
        municipalities={cities.withSheet}
        showcase={showcase}
      />
    </Main>
  );
}
