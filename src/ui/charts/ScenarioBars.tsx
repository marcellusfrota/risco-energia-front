import { formatNumber } from '../../domain/format/numbers.ts';
import type { SeasonEntry, SeasonOutlook } from '../../domain/models/season.ts';
import { chartWidth, useMediaQuery, useViewportWidth } from '../hooks/viewport.ts';
import { ChartTable, NUM, SCALE_TEXT } from './ChartTable.tsx';
import { LEFT, ROW, ScenarioRow } from './ScenarioRow.tsx';

const RIGHT = 72;
const TOP = 6;
const NO_RANGE = { central: null, low: null, high: null } as const;

interface Props {
  readonly outlook: SeasonOutlook;
  readonly entry: SeasonEntry;
  readonly placeName: string;
}

/** Horas da quadra em cada cenário, com a faixa provável e a faixa histórica ao fundo. */
export function ScenarioBars({ outlook, entry, placeName }: Props) {
  // Em duas colunas (>= 80rem), a do gráfico tem no máximo 35rem (560 px).
  const twoColumns = useMediaQuery('(width >= 80rem)');
  const viewport = useViewportWidth();
  const width = twoColumns ? 560 : chartWidth(viewport);
  const [r0, r1] = outlook.referenceYears;
  const rows = outlook.scenarios.map((s) => ({ scenario: s, range: entry.scenarios?.[s.id] ?? NO_RANGE }));
  const base = TOP + ROW * rows.length;
  const largest = Math.max(entry.maximum ?? 0, ...rows.map((r) => r.range.high ?? r.range.central ?? 0));
  const step = largest > 40 ? 10 : largest > 16 ? 5 : 2;
  const max = Math.max(step, Math.ceil(largest / step) * step);
  const px = (v: number) => LEFT + (v / max) * (width - LEFT - RIGHT);
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
  const minimum = entry.minimum ?? 0;
  const maximum = entry.maximum ?? 0;

  const title = `Horas sem energia por consumidor de fevereiro a maio de ${outlook.year}, em ${placeName}, em cada cenário`;

  return (
    <figure className="grid gap-3">
      <svg
        viewBox={`0 0 ${width} ${base + 40}`}
        role="group"
        aria-label={title}
        className="h-auto w-full overflow-visible"
      >
        <rect x={px(minimum)} y={TOP} width={Math.max(3, px(maximum) - px(minimum))} height={base - TOP} className="fill-track" />
        {ticks.map((v) => (
          <g key={v}>
            <line x1={px(v)} x2={px(v)} y1={base} y2={base + 5} className="stroke-ink-2 [stroke-width:1.5]" />
            <text x={px(v)} y={base + 24} textAnchor="middle" className={SCALE_TEXT}>{`${v} h`}</text>
          </g>
        ))}
        <line x1={LEFT} x2={width - RIGHT} y1={base} y2={base} className="stroke-ink-2 [stroke-width:1.5]" />
        {rows.map(({ scenario, range }, i) => (
          <ScenarioRow
            key={scenario.id}
            name={scenario.name}
            reference={scenario.id === 'referencia'}
            range={range}
            y0={TOP + ROW * i}
            width={width}
            px={px}
          />
        ))}
      </svg>
      <figcaption className="text-note text-ink-2">
        {`Cada barra é um cenário; o traço fino mostra a faixa provável. A área sombreada mostra as quadras de ${r0} a ${r1}: de ${formatNumber(entry.minimum)} a ${formatNumber(entry.maximum)} h.`}
      </figcaption>
      <ChartTable label={title}>
        <table>
          <thead>
            <tr>
              <th scope="col">Cenário</th>
              <th scope="col" className={NUM}>Horas</th>
              <th scope="col" className={NUM}>Faixa provável</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ scenario, range }) => (
              <tr key={scenario.id}>
                <th scope="row">{scenario.name}</th>
                <td className={NUM}>{`${formatNumber(range.central)} h`}</td>
                <td className={NUM}>{`${formatNumber(range.low)} a ${formatNumber(range.high)} h`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ChartTable>
    </figure>
  );
}
