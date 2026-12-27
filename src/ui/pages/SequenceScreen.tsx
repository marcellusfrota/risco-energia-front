import { privacyText } from '../../domain/rules/privacy/notice.ts';
import type { ScreenId } from '../../domain/rules/screens.ts';
import { AboutScreen } from '../screens/AboutScreen.tsx';
import { CausesScreen } from '../screens/CausesScreen.tsx';
import { ChanceScreen } from '../screens/ChanceScreen.tsx';
import { CircuitsScreen } from '../screens/CircuitsScreen.tsx';
import { CitiesScreen } from '../screens/CitiesScreen.tsx';
import { HoursScreen } from '../screens/HoursScreen.tsx';
import { MapScreen } from '../screens/MapScreen.tsx';
import { MonthsScreen } from '../screens/MonthsScreen.tsx';
import { PositionScreen } from '../screens/PositionScreen.tsx';
import { ProductsScreen } from '../screens/ProductsScreen.tsx';
import { SeasonScreen } from '../screens/SeasonScreen.tsx';
import type { SequenceData } from '../screens/sequenceData.ts';

/** Uma tela da sequência pelo id (`montarSequencia` da v1). */
export function SequenceScreen({ id, data }: { id: ScreenId; data: SequenceData }) {
  const { meta, place, showcase } = data;
  switch (id) {
    case 'horas':
      return <HoursScreen data={data} />;
    case 'posicao':
      return <PositionScreen data={data} />;
    case 'mapa':
      return <MapScreen meta={meta} municipalities={data.municipalities} withoutSheet={data.withoutSheet} />;
    case 'semana':
    case 'mes':
      return <ChanceScreen kind={id} data={data} />;
    case 'quadra':
      return meta.season ? <SeasonScreen data={data} outlook={meta.season} /> : null;
    case 'meses':
      return <MonthsScreen data={data} />;
    case 'causas':
      return <CausesScreen data={data} />;
    case 'circuitos':
      return place.kind === 'state' ? (
        <CitiesScreen state={meta.state} municipalities={data.municipalities} withoutSheet={data.withoutSheet} />
      ) : (
        <CircuitsScreen place={place} minCustomers={meta.coverage.minCustomersPerCircuit} />
      );
    case 'produtos':
      return <ProductsScreen products={showcase.products} categories={showcase.categories} />;
    case 'sobre': {
      const hasProducts = showcase.products.length > 0;
      const privacy = privacyText(hasProducts, showcase.advertiserFormUrl !== null);
      const distributors = place.kind === 'state' ? meta.distributors : place.distributors;
      return (
        <AboutScreen
          meta={meta}
          hasProducts={hasProducts}
          privacy={privacy}
          distributorNames={distributors.map((d) => d.name)}
        />
      );
    }
  }
}
