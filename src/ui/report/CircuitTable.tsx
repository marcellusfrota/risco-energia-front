import type { CircuitRow } from '../../domain/rules/report/circuits.ts';
import { CIRCUIT_COLUMNS } from '../../domain/rules/report/texts.ts';

const CELL = 'px-0 py-1.5 pr-3 whitespace-normal';

/** Os piores circuitos da cidade, até três. */
export function CircuitTable({ rows, labelledBy }: { rows: readonly CircuitRow[]; labelledBy: string }) {
  const { code, hours, customers } = CIRCUIT_COLUMNS;
  return (
    <table aria-labelledby={labelledBy} className="text-rot">
      <thead>
        <tr>
          {[code, hours, customers].map((name) => <th key={name} scope="col" className={CELL}>{name}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.code}>
            <th scope="row" className={CELL}>{row.code}</th>
            <td className={CELL}>{row.hours}</td>
            <td className={CELL}>{row.customers}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
