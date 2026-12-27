import { useShowcase } from '../../application/queries/queries.ts';
import { HOME_TITLE, useDocumentTitle } from '../hooks/useDocumentTitle.ts';
import { Main } from '../layout/Main.tsx';
import { optionalShowcase } from './combineQueries.ts';
import { ErrorState } from './ErrorState.tsx';
import { HomeContent } from './HomeContent.tsx';
import { LoadingState } from './LoadingState.tsx';
import { useSearchCities } from './useSearchCities.ts';

export interface HomePageProps {
  readonly errorMessage: string | null;
  readonly focusSearch: boolean;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/**
 * Tela inicial: escolha do estado e busca da cidade em todos os estados com dados. Os números de
 * cada estado ficam na página dele (#m=sp).
 */
export function HomePage(props: HomePageProps) {
  useDocumentTitle(HOME_TITLE);
  const loaded = useSearchCities();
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
  return (
    <Main>
      <HomeContent {...props} states={loaded.data.states} cities={loaded.data.cities} showcase={showcase} />
    </Main>
  );
}
