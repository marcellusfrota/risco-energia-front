import { formatPercent, formatShare } from '../../domain/format/numbers.ts';
import { capitalize } from '../../domain/format/text.ts';
import { hourRangeLabel, peakHour } from '../../domain/rules/distributor/extremes.ts';
import { ChartTable, NUM } from './ChartTable.tsx';
import { ColumnChart } from './ColumnChart.tsx';
import { niceScale } from './scale.ts';

/** Parte das interrupções que começa em cada hora, com o pico em destaque e a tabela equivalente. */
export function HourBars({ shares }: { shares: readonly number[] }) {
  const data = shares.map((share, h) => ({ label: `${h}h`, name: hourRangeLabel(h), value: share }));
  return (
    <figure className="grid gap-3">
      <ColumnChart
        data={data}
        title="Parte das interrupções que começam em cada hora do dia"
        scale={niceScale(Math.max(0, ...shares))}
        formatTick={formatPercent}
        formatValue={formatShare}
        valueNoun="das interrupções"
        tickEvery={6}
        highlight={peakHour(shares)}
      />
      <ChartTable label="Parte das interrupções em cada hora do dia">
        <table>
          <thead>
            <tr>
              <th scope="col">Hora</th>
              <th scope="col" className={NUM}>Parte das interrupções</th>
            </tr>
          </thead>
          <tbody>
            {shares.map((share, h) => (
              <tr key={h}>
                <th scope="row">{capitalize(hourRangeLabel(h))}</th>
                <td className={NUM}>{formatShare(share)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ChartTable>
    </figure>
  );
}
