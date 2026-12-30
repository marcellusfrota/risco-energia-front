import { formatNumber } from '../../domain/format/numbers.ts';
import { stateDistributorsLink } from '../../domain/rules/distributor/list.ts';
import { distributorLine } from '../../domain/rules/distributors.ts';
import { durationHash } from '../../domain/rules/duration/links.ts';
import { DURATION_BUTTON } from '../../domain/rules/duration/texts.ts';
import { hoursComparison } from '../../domain/rules/hours.ts';
import { periodLabel } from '../../domain/rules/period.ts';
import { soleCityNote } from '../../domain/rules/soleCity.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { LinkRow } from '../components/LinkRow.tsx';
import { PageLink } from '../components/PageLink.tsx';
import { RichText } from '../components/RichText.tsx';
import { Screen } from '../components/Screen.tsx';
import { BigNumber, Chip, Note, Paragraph } from '../components/text.tsx';
import { OutageButton } from '../outage/OutageButton.tsx';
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
      {link !== null && <PageLink href={link.href}>{link.text}</PageLink>}
      <Note>{`De ${periodLabel(meta.sheet)}.`}</Note>
      {place.kind === 'municipality' && (
        <LinkRow centered>
          {state.duration !== null && <PageLink href={durationHash(place.code)}>{DURATION_BUTTON}</PageLink>}
          <OutageButton />
        </LinkRow>
      )}
    </Screen>
  );
}
