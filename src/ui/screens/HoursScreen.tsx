import { formatNumber } from '../../domain/format/numbers.ts';
import { hoursComparison } from '../../domain/rules/hours.ts';
import { RichText } from '../components/RichText.tsx';
import { Screen } from '../components/Screen.tsx';
import { BigNumber, Chip, Note, Paragraph } from '../components/text.tsx';
import type { SequenceData } from './sequenceData.ts';

export function HoursScreen({ data }: { data: SequenceData }) {
  const { place, state, meta } = data;
  const isState = place.kind === 'state';
  const title = isState
    ? 'Em 12 meses, cada consumidor do Ceará ficou em média'
    : 'Em 12 meses, cada consumidor ficou em média';
  return (
    <Screen id="horas" label="Horas sem energia" icon="raio" title={title}>
      <BigNumber value={formatNumber(place.hours)} unit="h" />
      <Paragraph>
        <RichText segments={hoursComparison(place.hours, state.medianMunicipalityHours, isState)} />
      </Paragraph>
      <Chip centered>
        Em média, <strong>{formatNumber(place.interruptions, 1)}</strong> interrupções por consumidor no período.
      </Chip>
      <Note>{`De ${meta.sheet.label}.`}</Note>
    </Screen>
  );
}
