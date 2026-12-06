import { formatNumber } from '../../domain/format/numbers.ts';
import { rankFromEnd } from '../../domain/rules/position.ts';
import { PositionStrip } from '../charts/PositionStrip.tsx';
import { Screen } from '../components/Screen.tsx';
import { BigNumber, Note, Paragraph } from '../components/text.tsx';
import { CityLists } from './CityLists.tsx';
import type { SequenceData } from './sequenceData.ts';

export function PositionScreen({ data }: { data: SequenceData }) {
  const { place, state, meta, municipalities } = data;
  const hours = municipalities.flatMap((m) => (m.hours === null ? [] : [m.hours]));
  const total = hours.length;
  const note = <Note>{`De ${meta.sheet.label}.`}</Note>;

  if (place.kind === 'state') {
    return (
      <Screen
        id="posicao"
        label="As cidades do Ceará"
        icon="pino"
        title={`De ${formatNumber(Math.min(...hours))} a ${formatNumber(Math.max(...hours))} horas`}
        visual={<PositionStrip municipalities={municipalities} selected={null} />}
      >
        <Paragraph>
          {`É quanto cada consumidor ficou sem energia, em média, nas ${total} cidades com dados: ` +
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
      label="Posição no Ceará"
      icon="pino"
      title={`${place.name} é a ${rank}ª cidade com ${side} horas sem energia`}
      visual={<PositionStrip municipalities={municipalities} selected={place} />}
    >
      <BigNumber value={`${rank}ª`} unit={` de ${total}`} />
      <Paragraph>{`Entre as ${total} cidades do Ceará com dados. A régua mostra onde ${place.name} fica.`}</Paragraph>
      {note}
    </Screen>
  );
}
