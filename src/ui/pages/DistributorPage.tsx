import type { DistributorScreenId } from '../../domain/rules/distributor/screens.ts';
import { PlainPage } from '../layout/PlainPage.tsx';
import { DistributorSequence } from './DistributorSequence.tsx';
import { ErrorState } from './ErrorState.tsx';
import { HomePage } from './HomePage.tsx';
import { LoadingState } from './LoadingState.tsx';
import { useDistributorData } from './useDistributorData.ts';

const UNKNOWN_DISTRIBUTOR = 'Não achamos essa distribuidora nesta base. Escolha uma cidade na lista.';

export interface DistributorPageProps {
  readonly slug: string;
  readonly screen: DistributorScreenId | null;
  readonly moveFocus: boolean;
  readonly navigationId: number;
}

/** Endereço `#d=<slug>`: as telas de uma distribuidora. */
export function DistributorPage({ slug, screen, moveFocus, navigationId }: DistributorPageProps) {
  const load = useDistributorData(slug);
  switch (load.status) {
    case 'unknown':
      return <HomePage errorMessage={UNKNOWN_DISTRIBUTOR} focusSearch={false} moveFocus={false} navigationId={navigationId} />;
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
      return <DistributorSequence key={slug} data={load.data} screen={screen} moveFocus={moveFocus} navigationId={navigationId} />;
  }
}
