import { formatNumber } from '../../domain/format/numbers.ts';
import type { SeasonOutlook } from '../../domain/models/season.ts';
import { mechanismParagraphs, seasonSource, seasonWarnings } from '../../domain/rules/season.ts';
import { MechanismTable } from '../charts/MechanismTable.tsx';
import { ScenarioBars } from '../charts/ScenarioBars.tsx';
import { RichText } from '../components/RichText.tsx';
import { Screen } from '../components/Screen.tsx';
import { BigNumber, Note, Paragraph } from '../components/text.tsx';
import type { SequenceData } from './sequenceData.ts';

const LABEL = 'Próxima quadra chuvosa';
const CAVEAT = 'Cenários, não previsão. O efeito do El Niño sobre a rede é incerto: a seca e o calor puxam para lados opostos.';

/** Perspectiva da quadra chuvosa (D-031): só histórico, ou cenários de El Niño. */
export function SeasonScreen({ data, outlook }: { data: SequenceData; outlook: SeasonOutlook }) {
  const { place } = data;
  const entry = place.season;
  const who = place.kind === 'state' ? 'do Ceará' : `de ${place.name}`;
  const [r0, r1] = outlook.referenceYears;
  if (!entry) {
    return <Screen id="quadra" label={LABEL} icon="nuvem" title={`Ainda não há perspectiva da quadra chuvosa para ${place.name}`} />;
  }
  const source = seasonSource(outlook);
  if (!outlook.useClimate) {
    return (
      <Screen
        id="quadra"
        label={LABEL}
        icon="nuvem"
        title={`De fevereiro a maio, cada consumidor ${who} costuma ficar de ${formatNumber(entry.minimum)} a ${formatNumber(entry.maximum)} horas sem energia`}
      >
        <BigNumber value={formatNumber(entry.mean)} unit="h" />
        <Paragraph>
          {`é a média das quadras de ${r0} a ${r1}. Com o El Niño, a seca tende a reduzir as horas por raios, vento e árvores, ` +
            'e o calor tende a aumentar as falhas de equipamento e sobrecarga. No nosso teste, esse ajuste pelo clima não acertou ' +
            'mais que a média simples, por isso não mostramos números por cenário.'}
        </Paragraph>
        <Note>{`Estimativa, não previsão. ${source}`}</Note>
      </Screen>
    );
  }
  const [low, high] = entry.elNinoRange ?? [null, null];
  return (
    <Screen
      id="quadra"
      label={LABEL}
      icon="nuvem"
      title={`De fevereiro a maio de ${outlook.year}, sob El Niño, cada consumidor ${who} pode ficar de ${formatNumber(low)} a ${formatNumber(high)} horas sem energia`}
      visual={
        <div className="mx-auto grid max-w-[40rem] items-start gap-10 xl:max-w-none xl:grid-cols-[minmax(21.5rem,1fr)_minmax(0,35rem)] xl:gap-12">
          <MechanismTable outlook={outlook} />
          <ScenarioBars outlook={outlook} entry={entry} placeName={place.name} />
        </div>
      }
    >
      <BigNumber value={formatNumber(entry.scenarios?.tipico?.central)} unit="h" />
      <Paragraph>
        {`no cenário típico de El Niño. Na média das quadras de ${r0} a ${r1}, foram `}
        <strong>{`${formatNumber(entry.mean)} h`}</strong>.
      </Paragraph>
      {mechanismParagraphs(outlook).map((segments, i) => (
        <Paragraph key={i}>
          <RichText segments={segments} />
        </Paragraph>
      ))}
      <Note>{[CAVEAT, source, ...seasonWarnings(outlook)].join(' ')}</Note>
    </Screen>
  );
}
