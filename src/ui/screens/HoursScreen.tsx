import { formatNumber } from '../../domain/format/numbers.ts';
import { distributorLine } from '../../domain/rules/distributors.ts';
import { hoursComparison } from '../../domain/rules/hours.ts';
import { periodLabel } from '../../domain/rules/period.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { RichText } from '../components/RichText.tsx';
import { Screen } from '../components/Screen.tsx';
import { BigNumber, Chip, Note, Paragraph } from '../components/text.tsx';
import type { SequenceData } from './sequenceData.ts';

/** Primeira tela: horas sem energia no período da ficha, a comparação e quem distribui a energia. */
export function HoursScreen({ data }: { data: SequenceData }) {
  const { place, state, meta } = data;
  const isState = place.kind === 'state';
  const phrases = statePhrases(meta.state);
  const months = meta.sheet.months;
  const title = isState
    ? `Em ${months} meses, cada consumidor ${phrases.of} ficou em média`
    : `Em ${months} meses, cada consumidor ficou em média`;
  const distributors = distributorLine(place.kind === 'state' ? meta.distributors : place.distributors);
  return (
    <Screen id="horas" label="Horas sem energia" icon="raio" title={title}>
      <BigNumber value={formatNumber(place.hours)} unit="h" />
      <Paragraph>
        <RichText segments={hoursComparison(place.hours, state.medianMunicipalityHours, isState, phrases.of)} />
      </Paragraph>
      <Chip centered>
        Em média, <strong>{formatNumber(place.interruptions, 1)}</strong> interrupções por consumidor no período.
      </Chip>
      {distributors !== null && <Note>{distributors}</Note>}
      <Note>{`De ${periodLabel(meta.sheet)}.`}</Note>
    </Screen>
  );
}
