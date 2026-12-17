import { useCitiesOf, useShowcase, useStates } from '../../application/queries/queries.ts';
import type { StateCities } from '../../domain/models/municipality.ts';
import type { StateSummary } from '../../domain/models/states.ts';
import { searchCities } from '../../domain/rules/citySearch.ts';
import { HOME_TITLE, useDocumentTitle } from '../hooks/useDocumentTitle.ts';
import { Main } from '../layout/Main.tsx';
import { combine, optionalShowcase } from './combineQueries.ts';
import { ErrorState } from './ErrorState.tsx';
import { HomeContent } from './HomeContent.tsx';
import { LoadingState } from './LoadingState.tsx';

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
  const states = useStates();
  const cities = useCitiesOf(states.data?.map((s) => s.code) ?? []);
  const loaded = combine<[StateSummary[], ...StateCities[]]>(states, ...cities);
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
  const [stateList, ...cityLists] = loaded.data;
  const search = searchCities(
    stateList.flatMap((state, i) => {
      const list = cityLists[i];
      return list ? [{ state, cities: list }] : [];
    }),
  );
  return (
    <Main>
      <HomeContent {...props} states={stateList} cities={search} showcase={showcase} />
    </Main>
  );
}
