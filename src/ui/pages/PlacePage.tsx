import type { ScreenId } from '../../domain/rules/screens.ts';
import { Main } from '../layout/Main.tsx';
import { ErrorState } from './ErrorState.tsx';
import { HomePage } from './HomePage.tsx';
import { LoadingState } from './LoadingState.tsx';
import { Sequence } from './Sequence.tsx';
import { usePlaceData } from './usePlaceData.ts';
import { WithoutSheetPage } from './WithoutSheetPage.tsx';

const UNKNOWN_PLACE = 'Não achamos essa cidade nesta base. Escolha um nome da lista.';

export interface PlacePageProps {
  readonly code: string;
  readonly screen: ScreenId | null;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Endereço `#m=<código>`: as telas do estado ou de um município. */
export function PlacePage({ code, screen, moveFocus, navigationId }: PlacePageProps) {
  const load = usePlaceData(code);
  switch (load.status) {
    case 'unknown':
      return <HomePage errorMessage={UNKNOWN_PLACE} focusSearch={false} moveFocus={false} navigationId={navigationId} />;
    case 'withoutSheet':
      return (
        <WithoutSheetPage
          key={code}
          meta={load.data.meta}
          city={load.data.city}
          moveFocus={moveFocus}
          navigationId={navigationId}
        />
      );
    case 'error':
      return (
        <Main>
          <ErrorState onRetry={load.retry} />
        </Main>
      );
    case 'loading':
      return (
        <Main>
          <LoadingState />
        </Main>
      );
    case 'ready':
      return <Sequence key={code} data={load.data} screen={screen} moveFocus={moveFocus} navigationId={navigationId} />;
  }
}
