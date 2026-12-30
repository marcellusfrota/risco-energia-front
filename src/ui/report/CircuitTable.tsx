import { Fragment } from 'react';
import type { CircuitRow } from '../../domain/rules/report/circuits.ts';
import { CIRCUIT_COLUMNS } from '../../domain/rules/report/texts.ts';

const CELL = 'px-3 py-1.5 whitespace-normal first:pl-0 last:pr-0 @max-[26rem]:px-1';
const NUMBER = `${CELL} text-end`;

/** O código comprido ("142044_COLA2_7") só quebra depois do traço. */
function Code({ code }: { code: string }) {
  return code.split('_').map((part, i) => <Fragment key={i}>{i > 0 && <>_<wbr /></>}{part}</Fragment>);
}

/** Os piores circuitos da cidade, até três. Na tela estreita com letra grande, a tabela rola na própria área. */
export function CircuitTable({ rows, labelledBy }: { rows: readonly CircuitRow[]; labelledBy: string }) {
  const { code, hours, customers } = CIRCUIT_COLUMNS;
  return (
    <div role="region" tabIndex={0} aria-labelledby={labelledBy} className="overflow-x-auto wrap-normal contain-inline-size">
      <table aria-labelledby={labelledBy} className="text-rot">
        <thead>
          <tr>
            <th scope="col" className={CELL}>{code}</th>
            <th scope="col" className={NUMBER}>{hours}</th>
            <th scope="col" className={NUMBER}>{customers}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.code}>
              <th scope="row" className={CELL}><Code code={row.code} /></th>
              <td className={NUMBER}>{row.hours}</td>
              <td className={NUMBER}>{row.customers}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
