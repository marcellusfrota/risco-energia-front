import { hourSentences } from '../../../domain/rules/distributor/extremes.ts';
import { HourBars } from '../../charts/HourBars.tsx';
import { Screen } from '../../components/Screen.tsx';
import { Note, Paragraph } from '../../components/text.tsx';
import type { DistributorData } from './distributorData.ts';

/** A hora do dia em que as interrupções começam, pesada pelos consumidores atingidos. */
export function HourScreen({ data }: { data: DistributorData }) {
  const { startHourShares: shares, periodLabel } = data.page.character;
  const visual = shares !== null && shares.length > 0 ? <HourBars shares={shares} /> : undefined;
  return (
    <Screen id="hora" label="Hora do dia" icon="semana" title="A que horas as interrupções começam" visual={visual}>
      {hourSentences(shares).map((line) => (
        <Paragraph key={line}>{line}</Paragraph>
      ))}
      <Note>{`De ${periodLabel}.`}</Note>
    </Screen>
  );
}
