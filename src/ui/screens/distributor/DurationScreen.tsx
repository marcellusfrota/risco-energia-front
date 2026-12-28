import { formatInteger } from '../../../domain/format/numbers.ts';
import { durationSentences, plannedSentence } from '../../../domain/rules/distributor/character.ts';
import { hasShortCut } from '../../../domain/rules/distributor/openData.ts';
import { Screen } from '../../components/Screen.tsx';
import { BigNumber, Chip, Note, Paragraph } from '../../components/text.tsx';
import type { DistributorData } from './distributorData.ts';

/** Quanto dura uma interrupção e quanto das horas veio de desligamentos programados. */
export function DurationScreen({ data }: { data: DistributorData }) {
  const { duration, plannedShare, periodLabel } = data.page.character;
  const planned = plannedSentence(plannedShare);
  return (
    <Screen id="duracao" label="Quanto dura" icon="raio" title="Quanto dura uma interrupção">
      {duration !== null && <BigNumber value={formatInteger(duration.medianMinutes)} unit="min" />}
      {durationSentences(duration).map((line) => (
        <Paragraph key={line}>{line}</Paragraph>
      ))}
      {planned !== null && <Chip centered>{planned}</Chip>}
      <Note>Os outros números desta página contam só as interrupções não programadas.</Note>
      {hasShortCut(data.page.dataQuality) && <Note>Só entram interrupções de 3 minutos ou mais.</Note>}
      <Note>{`De ${periodLabel}.`}</Note>
    </Screen>
  );
}
