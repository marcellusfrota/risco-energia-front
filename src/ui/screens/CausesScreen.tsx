import { formatPercent } from '../../domain/format/numbers.ts';
import { causeCategory, causeLead, orderedCauses } from '../../domain/rules/causes.ts';
import { CauseList } from '../charts/CauseList.tsx';
import { causeIconName } from '../components/causeIcon.ts';
import { Screen } from '../components/Screen.tsx';
import { BigNumber, Note } from '../components/text.tsx';
import type { SequenceData } from './sequenceData.ts';

const LABEL = 'Por que falta';

export function CausesScreen({ data }: { data: SequenceData }) {
  const { place, meta } = data;
  const index = place.highlights.mainCause;
  const main = index === null ? undefined : meta.causes[index];
  if (index === null || !main) {
    return <Screen id="causas" label={LABEL} icon="outras" title="Ainda não há registros suficientes para mostrar as causas" />;
  }
  const share = place.causeShares[index] ?? 0;
  return (
    <Screen
      id="causas"
      label={LABEL}
      icon={causeIconName(causeCategory(main.key))}
      title={`${causeLead(share)} das horas sem energia veio ${main.origin}`}
      visual={<CauseList causes={orderedCauses(meta.causes, place.causeShares)} />}
    >
      <BigNumber value={formatPercent(share)} />
      <Note>
        {`Grupos de causa que ${meta.distributors.length > 1 ? 'as distribuidoras informam' : 'a distribuidora informa'} ` +
          'à ANEEL, pesados pelas horas sem energia de cada consumidor.'}
      </Note>
    </Screen>
  );
}
