import type { DistributorScreenId } from '../../../domain/rules/distributor/screens.ts';
import { DistributorAboutScreen } from './DistributorAboutScreen.tsx';
import type { DistributorData } from './distributorData.ts';
import { OpeningScreen } from './OpeningScreen.tsx';

/** A tela da distribuidora para cada id da sequência. */
export function DistributorScreen({ id, data }: { id: DistributorScreenId; data: DistributorData }) {
  switch (id) {
    case 'abertura':
      return <OpeningScreen data={data} />;
    case 'sobre':
      return <DistributorAboutScreen name={data.page.name} />;
    default:
      return null;
  }
}
