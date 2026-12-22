import type { DistributorScreenId } from '../../../domain/rules/distributor/screens.ts';
import { DistributorAboutScreen } from './DistributorAboutScreen.tsx';
import { DistributorCitiesScreen } from './DistributorCitiesScreen.tsx';
import type { DistributorData } from './distributorData.ts';
import { DurationScreen } from './DurationScreen.tsx';
import { ExtremesScreen } from './ExtremesScreen.tsx';
import { HourScreen } from './HourScreen.tsx';
import { ModelScreen } from './ModelScreen.tsx';
import { OpenDataScreen } from './OpenDataScreen.tsx';
import { OpeningScreen } from './OpeningScreen.tsx';
import { YearsScreen } from './YearsScreen.tsx';

/** A tela da distribuidora para cada id da sequência. */
export function DistributorScreen({ id, data }: { id: DistributorScreenId; data: DistributorData }) {
  switch (id) {
    case 'abertura':
      return <OpeningScreen data={data} />;
    case 'anos':
      return <YearsScreen data={data} />;
    case 'duracao':
      return <DurationScreen data={data} />;
    case 'extremos':
      return <ExtremesScreen data={data} />;
    case 'hora':
      return <HourScreen data={data} />;
    case 'cidades':
      return <DistributorCitiesScreen data={data} />;
    case 'dados':
      return <OpenDataScreen data={data} />;
    case 'modelo':
      return <ModelScreen data={data} />;
    case 'sobre':
      return <DistributorAboutScreen name={data.page.name} />;
  }
}
