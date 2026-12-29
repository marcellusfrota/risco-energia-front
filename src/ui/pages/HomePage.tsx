import { HOME_TITLE, useDocumentTitle } from '../hooks/useDocumentTitle.ts';
import { PlainPage } from '../layout/PlainPage.tsx';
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

  if (loaded.status === 'error') {
    return (
      <PlainPage>
        <ErrorState onRetry={loaded.retry} />
      </PlainPage>
    );
  }
  if (loaded.status === 'loading') {
    return (
      <PlainPage>
        <LoadingState />
      </PlainPage>
    );
  }
  return (
    <PlainPage>
      <HomeContent {...props} {...loaded.data} />
    </PlainPage>
  );
}
