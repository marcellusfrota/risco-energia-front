import { formatPercent } from '../../domain/format/numbers.ts';
import { MONTHS_LONG } from '../../domain/format/months.ts';
import { capitalize } from '../../domain/format/text.ts';
import { ChartTable, NUM, SCALE_TEXT } from './ChartTable.tsx';
import { MonthBar, type MonthGeometry } from './MonthBar.tsx';

const WIDTH = 360;
const HEIGHT = 206;
const LEFT = 38;
const RIGHT = 6;
const TOP = 22;
const BASE = 170;

/** Parte das horas sem energia em cada mês (`colunasMeses` da v1). */
export function MonthBars({ shares, title }: { shares: readonly number[]; title: string }) {
  const max = Math.max(...shares, 0.01);
  const step = max > 0.25 ? 0.1 : 0.05;
  const steps = Math.ceil(max / step - 1e-9);
  const ceiling = steps * step;
  const band = (WIDTH - LEFT - RIGHT) / 12;
  const g: MonthGeometry = {
    left: LEFT,
    band,
    barWidth: Math.min(22, band * 0.66),
    top: TOP,
    base: BASE,
    y: (v) => BASE - (v / ceiling) * (BASE - TOP),
  };
  const peak = shares.indexOf(Math.max(...shares));

  return (
    <figure className="grid gap-3">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-label={title} className="h-auto w-full overflow-visible">
        {Array.from({ length: steps + 1 }, (_, i) => i * step).map((v, i) => (
          <g key={i}>
            <line x1={LEFT} x2={WIDTH - RIGHT} y1={g.y(v)} y2={g.y(v)} className={i === 0 ? 'stroke-ink [stroke-width:1.5]' : 'stroke-line'} />
            <text x={LEFT - 6} y={g.y(v) + 4} textAnchor="end" className={SCALE_TEXT}>{formatPercent(v)}</text>
          </g>
        ))}
        {shares.map((share, i) => (
          <MonthBar key={i} index={i} share={share} peak={i === peak} g={g} />
        ))}
      </svg>
      <ChartTable label={title}>
        <table>
          <thead>
            <tr>
              <th scope="col">Mês</th>
              <th scope="col" className={NUM}>Parte das horas</th>
            </tr>
          </thead>
          <tbody>
            {shares.map((share, i) => (
              <tr key={i}>
                <th scope="row">{capitalize(MONTHS_LONG[i] ?? '')}</th>
                <td className={NUM}>{formatPercent(share)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ChartTable>
    </figure>
  );
}
