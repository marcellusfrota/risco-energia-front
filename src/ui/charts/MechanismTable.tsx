import { useId } from 'react';
import { formatSignedPercent } from '../../domain/format/numbers.ts';
import { capitalize } from '../../domain/format/text.ts';
import type { SeasonOutlook } from '../../domain/models/season.ts';
import { MECHANISMS, mechanismArrow } from '../../domain/rules/season.ts';

/** No celular o recuo diminui, para as quatro colunas caberem em 360 px sem rolar. */
const CELL = '[&_td]:px-1 [&_td]:py-2 [&_th]:px-1 [&_th]:py-2 [&_th]:whitespace-normal sm:[&_td]:px-[0.6rem] sm:[&_th]:px-[0.6rem]';

/**
 * Variação das horas por causa em cada cenário de El Niño (sem a média de referência). Onde não cabe,
 * a tabela rola dentro da própria área, sem alargar a página (como em `ChartTable`).
 */
export function MechanismTable({ outlook }: { outlook: SeasonOutlook }) {
  const id = useId();
  const scenarios = outlook.scenarios.filter((s) => s.id !== 'referencia');
  return (
    <div role="region" tabIndex={0} aria-labelledby={id} className="overflow-x-auto contain-inline-size">
      <table className={`text-note ${CELL}`}>
        <caption id={id} className="px-0 pt-0 pb-2 text-start text-note font-bold">
          Variação das horas em cada cenário de El Niño
        </caption>
        <thead>
          <tr>
            <th scope="col">Causa</th>
            {scenarios.map((s) => (
              <th key={s.id} scope="col" className="text-end">
                {capitalize(s.name.replace('El Niño ', ''))}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MECHANISMS.map((m) => (
            <tr key={m.id}>
              <th scope="row">{m.name}</th>
              {scenarios.map((s) => {
                const change = s.mechanisms[m.id] ?? null;
                return (
                  <td key={s.id} className="text-end whitespace-nowrap">
                    <span aria-hidden="true" className="font-bold text-data">
                      {mechanismArrow(change)}
                    </span>{' '}
                    {formatSignedPercent(change)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
