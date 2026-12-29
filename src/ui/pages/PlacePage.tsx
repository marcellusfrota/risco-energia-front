import { UNKNOWN_CITY } from '../../domain/rules/citySearch.ts';
import type { ScreenId } from '../../domain/rules/screens.ts';
import { PlainPage } from '../layout/PlainPage.tsx';
import { ErrorState } from './ErrorState.tsx';
import { HomePage } from './HomePage.tsx';
import { LoadingState } from './LoadingState.tsx';
import { Sequence } from './Sequence.tsx';
import { usePlaceData } from './usePlaceData.ts';
import { WithoutSheetPage } from './WithoutSheetPage.tsx';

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
      return <HomePage errorMessage={UNKNOWN_CITY} focusSearch={false} moveFocus={false} navigationId={navigationId} />;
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
        <PlainPage>
          <ErrorState onRetry={load.retry} />
        </PlainPage>
      );
    case 'loading':
      return (
        <PlainPage>
          <LoadingState />
        </PlainPage>
      );
    case 'ready':
      return <Sequence key={code} data={load.data} screen={screen} moveFocus={moveFocus} navigationId={navigationId} />;
  }
}
