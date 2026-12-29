import { formatNumber } from '../../domain/format/numbers.ts';
import { stateDistributorsLink } from '../../domain/rules/distributor/list.ts';
import { distributorLine } from '../../domain/rules/distributors.ts';
import { durationHash } from '../../domain/rules/duration/links.ts';
import { hoursComparison } from '../../domain/rules/hours.ts';
import { periodLabel } from '../../domain/rules/period.ts';
import { soleCityNote } from '../../domain/rules/soleCity.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { RichText } from '../components/RichText.tsx';
import { Screen } from '../components/Screen.tsx';
import { BigNumber, Chip, Note, Paragraph } from '../components/text.tsx';
import { OutageLinks } from '../outage/OutageLinks.tsx';
import { isSoleCity, type SequenceData } from './sequenceData.ts';

/** Primeira tela: horas sem energia no período da ficha, a comparação e quem distribui a energia. */
export function HoursScreen({ data }: { data: SequenceData }) {
  const { place, state, meta } = data;
  const isState = place.kind === 'state';
  const sole = isSoleCity(data);
  const phrases = statePhrases(meta.state);
  const months = meta.sheet.months;
  const title = isState
    ? `Em ${months} meses, cada consumidor ${phrases.of} ficou em média`
    : `Em ${months} meses, cada consumidor ficou em média`;
  const distributors = distributorLine(place.kind === 'state' ? meta.distributors : place.distributors);
  const link = isState || sole ? stateDistributorsLink(meta.state, meta.distributors) : null;
  const note = sole ? soleCityNote(meta.state.code) : null;
  const median = sole ? null : state.medianMunicipalityHours;
  return (
    <Screen id="horas" label="Horas sem energia" icon="raio" title={title}>
      <BigNumber value={formatNumber(place.hours)} unit="h" />
      <Paragraph>
        <RichText segments={hoursComparison(place.hours, median, isState, phrases.of)} />
      </Paragraph>
      <Chip centered>
        Em média, <strong>{formatNumber(place.interruptions, 1)}</strong> interrupções por consumidor no período.
      </Chip>
      {note !== null && <Note>{note}</Note>}
      {distributors !== null && <Note>{distributors}</Note>}
      {link !== null && (
        <Note>
          <a href={link.href} className="inline-block py-[0.55rem] font-bold">{link.text}</a>
        </Note>
      )}
      <Note>{`De ${periodLabel(meta.sheet)}.`}</Note>
      {place.kind === 'municipality' && state.duration !== null && (
        <Note>
          <a href={durationHash(place.code)} className="inline-block py-[0.55rem] font-bold">
            {`Quanto tempo a luz demora para voltar em ${place.name}?`}
          </a>
        </Note>
      )}
      {place.kind === 'municipality' && <OutageLinks codes={place.distributors.map((d) => d.code)} />}
    </Screen>
  );
}
