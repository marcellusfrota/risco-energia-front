import { useId } from 'react';
import type { Criterion } from '../../domain/models/distributorData.ts';
import { criterionName, formatMetric, limitText, resultText } from '../../domain/rules/distributor/model.ts';
import { NUM } from './ChartTable.tsx';

const WRAP = 'whitespace-normal';
/** No celular, letra e espaçamento da tabela dos mecanismos: com o padrão, o resultado não cabe em 390 px. */
const COMPACT = 'max-sm:text-note max-sm:[&_td]:px-[0.6rem] max-sm:[&_th]:px-[0.6rem]';

/**
 * Os critérios de um horizonte; o resultado vai escrito, nunca só na cor. Nome, limite e resultado
 * quebram linha (o padrão das tabelas é não quebrar), para a tabela caber na coluna do gráfico sem
 * esconder o resultado na rolagem; o valor fica numa linha só.
 */
export function CriteriaTable({ caption, criteria }: { caption: string; criteria: readonly Criterion[] }) {
  const id = useId();
  return (
    <div role="region" tabIndex={0} aria-labelledby={id} className="overflow-x-auto rounded-card border border-line bg-white">
      <table className={COMPACT}>
        <caption id={id}>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Critério</th>
            <th scope="col" className={NUM}>Valor</th>
            <th scope="col">Limite</th>
            <th scope="col">Resultado</th>
          </tr>
        </thead>
        <tbody>
          {criteria.map((c) => (
            <tr key={c.criterion}>
              <th scope="row" className={WRAP}>{criterionName(c.criterion)}</th>
              <td className={NUM}>{formatMetric(c.value)}</td>
              <td className={WRAP}>{limitText(c)}</td>
              <td className={c.within ? WRAP : `${WRAP} font-bold`}>{resultText(c.within)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
