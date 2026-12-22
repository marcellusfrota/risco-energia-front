import { formatNumber } from '../../../domain/format/numbers.ts';
import { recentSentences, SERIES_CAVEAT, WORST_DAYS_COLUMN_NOTE } from '../../../domain/rules/distributor/series.ts';
import { YearBars } from '../../charts/YearBars.tsx';
import { Screen } from '../../components/Screen.tsx';
import { BigNumber, Note, Paragraph } from '../../components/text.tsx';
import type { DistributorData } from './distributorData.ts';

const LABEL = 'Ao longo dos anos';

/** A distribuidora desde 2018, com o ano corrente ao lado dos mesmos meses do ano anterior. */
export function YearsScreen({ data }: { data: DistributorData }) {
  const { years, recent } = data.page.series;
  const first = years[0];
  if (first === undefined) {
    return <Screen id="anos" label={LABEL} icon="barras" title="Ainda não há anos publicados para mostrar" />;
  }
  const hours = recent?.current.hours ?? null;
  return (
    <Screen id="anos" label={LABEL} icon="barras" title={`Como o serviço mudou desde ${first.year}`} visual={<YearBars years={years} />}>
      {hours !== null && <BigNumber value={formatNumber(hours)} unit="h" />}
      {recentSentences(recent).map((line) => (
        <Paragraph key={line}>{line}</Paragraph>
      ))}
      <Note>{WORST_DAYS_COLUMN_NOTE}</Note>
      <Note>{SERIES_CAVEAT}</Note>
    </Screen>
  );
}
