import type { CompareRow } from '../../domain/rules/compare/comparison.ts';
import { CITY, COLUMN_TINTS, ROW, SUBJECT } from './tableStyles.ts';

/** Um assunto e o valor de cada cidade. */
export function SubjectRow({ label, values }: CompareRow) {
  return (
    <tr role="row" className={ROW}>
      <th role="rowheader" scope="row" className={SUBJECT}>{label}</th>
      {values.map((value, i) => (
        // A regra toma a célula por `gridcell`, que é de tabela editável; esta é só de ler.
        // eslint-disable-next-line jsx-a11y/no-interactive-element-to-noninteractive-role
        <td key={COLUMN_TINTS[i]} role="cell" className={`${CITY} ${COLUMN_TINTS[i] ?? ''}`}>{value}</td>
      ))}
    </tr>
  );
}
