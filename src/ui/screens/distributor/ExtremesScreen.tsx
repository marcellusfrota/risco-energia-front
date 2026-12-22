import { formatPercent } from '../../../domain/format/numbers.ts';
import { EXCLUSION_CAVEAT, EXCLUSION_EXPLAINED, EXCLUSION_LABELS, EXCLUSION_ORDER, worstDaysSentence } from '../../../domain/rules/distributor/extremes.ts';
import { recentPeriodLabel } from '../../../domain/rules/distributor/series.ts';
import { ShareBars } from '../../charts/ShareBars.tsx';
import { WorstDaysList } from '../../charts/WorstDaysList.tsx';
import { Screen } from '../../components/Screen.tsx';
import { BigNumber, Note, Paragraph } from '../../components/text.tsx';
import type { DistributorData } from './distributorData.ts';
import { ExclusionTable } from './ExclusionTable.tsx';

/** Os piores dias do período e o motivo que a distribuidora declarou para tirar horas da conta. */
export function ExtremesScreen({ data }: { data: DistributorData }) {
  const { character, series } = data.page;
  const { worstDays, periodLabel } = character;
  const { recent } = series;
  const exclusions = recent?.current.exclusions ?? null;
  const visual = (
    <div className="grid gap-8">
      {worstDays !== null && <WorstDaysList days={worstDays.days} />}
      {recent !== null && exclusions !== null ? (
        <ShareBars
          caption={`Motivo declarado, de ${recentPeriodLabel(recent)}`}
          items={EXCLUSION_ORDER.map((k) => ({ key: k, label: EXCLUSION_LABELS[k], share: exclusions[k] }))}
        />
      ) : (
        <Paragraph>{`Ainda não há motivos declarados ${recent === null ? 'deste ano' : `de ${recent.year}`}.`}</Paragraph>
      )}
      <ExclusionTable series={series} />
    </div>
  );
  return (
    <Screen id="extremos" label="Dias extremos" icon="nuvem" title="Os dias extremos" visual={visual}>
      {worstDays !== null && <BigNumber value={formatPercent(worstDays.share)} />}
      <Paragraph>{worstDaysSentence(worstDays, periodLabel)}</Paragraph>
      <Paragraph>{EXCLUSION_EXPLAINED}</Paragraph>
      <Paragraph>{EXCLUSION_CAVEAT}</Paragraph>
      <Note>{`De ${periodLabel}.`}</Note>
    </Screen>
  );
}
