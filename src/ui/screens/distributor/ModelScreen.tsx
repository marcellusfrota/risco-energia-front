import { HORIZON_LABELS, modelSentences } from '../../../domain/rules/distributor/model.ts';
import { CriteriaTable } from '../../charts/CriteriaTable.tsx';
import { Screen } from '../../components/Screen.tsx';
import { Paragraph } from '../../components/text.tsx';
import type { DistributorData } from './distributorData.ts';

/** Como o modelo foi no teste final, nos circuitos desta distribuidora. */
export function ModelScreen({ data }: { data: DistributorData }) {
  const { model } = data.page;
  const empty = model.week.length === 0 && model.month.length === 0;
  // As duas tabelas lado a lado só a partir de 80rem: em 1024 px, a metade (389 px) não cabe a
  // tabela (401 px) e o resultado ficaria escondido na rolagem; em 1280 px, cabe (medido em 2026-12-22).
  const pair = model.week.length > 0 && model.month.length > 0;
  const visual = empty ? undefined : (
    <div className={pair ? 'grid gap-8 xl:grid-cols-2 xl:items-start' : 'grid gap-8'}>
      {model.week.length > 0 && <CriteriaTable caption={HORIZON_LABELS.week} criteria={model.week} />}
      {model.month.length > 0 && <CriteriaTable caption={HORIZON_LABELS.month} criteria={model.month} />}
    </div>
  );
  return (
    <Screen id="modelo" label="Modelo" icon="chave" title="Como o modelo foi no teste final" visual={visual}>
      {modelSentences(model).map((line) => (
        <Paragraph key={line}>{line}</Paragraph>
      ))}
    </Screen>
  );
}
