import { monthName } from '../../domain/format/months.ts';
import { formatNumber, formatPercent } from '../../domain/format/numbers.ts';
import { formatList } from '../../domain/format/text.ts';
import type { YearPoint } from '../../domain/models/distributorSeries.ts';
import { ChartTable, NUM } from './ChartTable.tsx';
import { ColumnChart } from './ColumnChart.tsx';
import { niceScale } from './scale.ts';

const MARKED_NOTE = '* Ano com mês sem dado: o mês que falta não entra na conta, e nada é estimado no lugar.';

const missingText = (months: readonly string[]) =>
  months.length === 0 ? '—' : formatList(months.map((iso) => monthName(Number(iso.slice(5, 7)))));

/** Horas sem energia por consumidor em cada ano, com o último em destaque e a tabela equivalente. */
export function YearBars({ years }: { years: readonly YearPoint[] }) {
  const data = years.map((y) => ({
    label: String(y.year),
    name: String(y.year),
    value: y.hours,
    marked: y.missingMonths.length > 0,
  }));
  const max = Math.max(0, ...years.map((y) => y.hours ?? 0));
  const anyMarked = data.some((d) => d.marked);
  return (
    <figure className="grid gap-3">
      <ColumnChart
        data={data}
        title="Horas sem energia por consumidor em cada ano"
        scale={niceScale(max)}
        formatTick={(v) => formatNumber(v, 0)}
        formatValue={(v) => formatNumber(v)}
        valueNoun="horas por consumidor"
        highlight={years.length > 0 ? years.length - 1 : null}
      />
      {anyMarked && <figcaption className="text-note text-ink-2">{MARKED_NOTE}</figcaption>}
      <ChartTable label="Horas sem energia por consumidor em cada ano">
        <table>
          <thead>
            <tr>
              <th scope="col">Ano</th>
              <th scope="col" className={NUM}>Horas por consumidor</th>
              <th scope="col" className={NUM}>Interrupções por consumidor</th>
              <th scope="col" className={NUM}>Nos 10 piores dias</th>
              <th scope="col">Meses sem dado</th>
            </tr>
          </thead>
          <tbody>
            {years.map((y) => (
              <tr key={y.year}>
                <th scope="row">{y.year}</th>
                <td className={NUM}>{formatNumber(y.hours)}</td>
                <td className={NUM}>{formatNumber(y.interruptions)}</td>
                <td className={NUM}>{formatPercent(y.worstDaysShare)}</td>
                <td>{missingText(y.missingMonths)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ChartTable>
    </figure>
  );
}
