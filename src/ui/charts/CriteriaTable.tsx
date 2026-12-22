import { useId } from 'react';
import type { Criterion } from '../../domain/models/distributorData.ts';
import { criterionName, formatMetric, limitText, resultText } from '../../domain/rules/distributor/model.ts';
import { NUM } from './ChartTable.tsx';

/** Os critérios de um horizonte; o resultado vai escrito, nunca só na cor. */
export function CriteriaTable({ caption, criteria }: { caption: string; criteria: readonly Criterion[] }) {
  const id = useId();
  return (
    <div role="region" tabIndex={0} aria-labelledby={id} className="overflow-x-auto rounded-card border border-line bg-white">
      <table>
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
              <th scope="row">{criterionName(c.criterion)}</th>
              <td className={NUM}>{formatMetric(c.value)}</td>
              <td>{limitText(c)}</td>
              <td className={c.within ? '' : 'font-bold'}>{resultText(c.within)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
