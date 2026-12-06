import { monthName } from '../../domain/format/months.ts';
import { formatPercent } from '../../domain/format/numbers.ts';
import { capitalize } from '../../domain/format/text.ts';
import { MonthBars } from '../charts/MonthBars.tsx';
import { Screen } from '../components/Screen.tsx';
import { Note, Paragraph } from '../components/text.tsx';
import type { SequenceData } from './sequenceData.ts';

export function MonthsScreen({ data }: { data: SequenceData }) {
  const { place, meta } = data;
  const peak = place.highlights.peakMonth;
  if (peak === null) {
    return <Screen id="meses" label="Em que meses" icon="barras" title="Ainda não há registros suficientes para mostrar os meses" />;
  }
  const where = place.kind === 'state' ? ' no Ceará' : '';
  return (
    <Screen
      id="meses"
      label="Em que meses"
      icon="barras"
      title={`${capitalize(monthName(peak))} é o mês em que a energia mais falta${where}`}
      visual={<MonthBars shares={place.monthShares} title={`Parte das horas sem energia em cada mês, em ${place.name}`} />}
    >
      <Paragraph>
        Na quadra chuvosa, de fevereiro a maio, ficam <strong>{formatPercent(place.highlights.rainySeasonShare)}</strong>{' '}
        das horas sem energia do ano.
      </Paragraph>
      <Note>{`Padrão medido em ${meta.monthProfile.years} anos de registros.`}</Note>
    </Screen>
  );
}
