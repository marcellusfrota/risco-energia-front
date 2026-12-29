import { useId } from 'react';
import { formatNumber, formatPercent } from '../../domain/format/numbers.ts';
import type { SunTaxTable as Table } from '../../domain/rules/sunTax/table.ts';
import { VALUE_TABLE } from '../../domain/rules/sunTax/texts.ts';

/** Recuos menores no celular, para as cinco colunas caberem na tela sem rolar para o lado. */
const CELL = 'px-1 first:pl-2 last:pr-2 sm:px-4';
const NUMBER = `${CELL} text-end`;

/** O preço de 100 kWh em cada distribuidora: sem painel e, com painel, a energia que vai para a rede e volta. */
export function SunTaxTable({ table: { years: [first, second], rows } }: { table: Table }) {
  const captionId = useId();
  return (
    <div
      role="region"
      tabIndex={0}
      aria-labelledby={captionId}
      className="overflow-x-auto rounded-card border border-line wrap-normal max-sm:-mx-3 max-sm:[&_table]:text-[0.9375rem]"
    >
      <table>
        <caption id={captionId} className="max-sm:px-2">{VALUE_TABLE.caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={`${CELL} whitespace-normal`}>{VALUE_TABLE.name}</th>
            <th scope="col" className={`${NUMBER} whitespace-normal`}>{VALUE_TABLE.without}</th>
            <th scope="col" className={`${NUMBER} whitespace-normal`}>{`Em ${first}`}</th>
            <th scope="col" className={`${NUMBER} whitespace-normal`}>{`Em ${second}`}</th>
            <th scope="col" className={`${NUMBER} whitespace-normal`}>{VALUE_TABLE.saving}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ code, name, without, costs, saving }) => (
            <tr key={code}>
              <th scope="row" className={`${CELL} whitespace-normal`}>{name}</th>
              <td className={NUMBER}>{formatNumber(without, 2)}</td>
              <td className={NUMBER}>{formatNumber(costs[0], 2)}</td>
              <td className={NUMBER}>{formatNumber(costs[1], 2)}</td>
              <td className={NUMBER}>{formatPercent(saving)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
