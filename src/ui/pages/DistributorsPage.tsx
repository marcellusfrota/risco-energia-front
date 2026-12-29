import { PlainPage } from '../layout/PlainPage.tsx';
import { DistributorsContent } from './DistributorsContent.tsx';
import { ErrorState } from './ErrorState.tsx';
import { HomePage } from './HomePage.tsx';
import { LoadingState } from './LoadingState.tsx';
import { useDistributorsListing } from './useDistributorsListing.ts';

const UNKNOWN_STATE = 'Não achamos as distribuidoras desse estado. Escolha uma cidade na lista.';

export interface DistributorsPageProps {
  readonly state: string;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Endereço `#distribuidoras=<uf>`: as distribuidoras de um estado, em ordem alfabética. */
export function DistributorsPage({ state, moveFocus, navigationId }: DistributorsPageProps) {
  const load = useDistributorsListing(state);
  switch (load.status) {
    case 'unknown':
      return <HomePage errorMessage={UNKNOWN_STATE} focusSearch={false} moveFocus={false} navigationId={navigationId} />;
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
      return <DistributorsContent key={state} data={load.data} moveFocus={moveFocus} navigationId={navigationId} />;
  }
}
