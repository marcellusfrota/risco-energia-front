import { formatNumber } from '../../domain/format/numbers.ts';
import { periodLabel } from '../../domain/rules/period.ts';
import { rankFromEnd } from '../../domain/rules/position.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { PositionStrip } from '../charts/PositionStrip.tsx';
import { Screen } from '../components/Screen.tsx';
import { BigNumber, Note, Paragraph } from '../components/text.tsx';
import { CityLists } from './CityLists.tsx';
import type { SequenceData } from './sequenceData.ts';

export function PositionScreen({ data }: { data: SequenceData }) {
  const { place, state, meta, municipalities } = data;
  const phrases = statePhrases(meta.state);
  const hours = municipalities.flatMap((m) => (m.hours === null ? [] : [m.hours]));
  const total = hours.length;
  const note = <Note>{`De ${periodLabel(meta.sheet)}.`}</Note>;

  if (place.kind === 'state') {
    return (
      <Screen
        id="posicao"
        label={`As cidades ${phrases.of}`}
        icon="pino"
        title={`De ${formatNumber(Math.min(...hours))} a ${formatNumber(Math.max(...hours))} horas`}
        visual={<PositionStrip municipalities={municipalities} selected={null} stateOf={phrases.of} />}
      >
        <Paragraph>
          {`É quanto cada consumidor ficou sem energia, em média, nas ${total} cidades com ficha própria: ` +
            'a diferença entre elas é grande. Toque numa cidade para ver a história dela.'}
        </Paragraph>
        <CityLists fewest={state.fewestHours} most={state.mostHours} />
        {note}
      </Screen>
    );
  }

  const { rank, side } = rankFromEnd(place.position, total);
  return (
    <Screen
      id="posicao"
      label={`Posição ${phrases.in}`}
      icon="pino"
      title={`${place.name} é a ${rank}ª cidade com ${side} horas sem energia`}
      visual={<PositionStrip municipalities={municipalities} selected={place} stateOf={phrases.of} />}
    >
      <BigNumber value={`${rank}ª`} unit={` de ${total}`} />
      <Paragraph>{`Entre as ${total} cidades ${phrases.of} com ficha própria. A régua mostra onde ${place.name} fica.`}</Paragraph>
      {note}
    </Screen>
  );
}
