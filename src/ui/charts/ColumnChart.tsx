import { SCALE_TEXT } from './ChartTable.tsx';
import { ColumnBar, type ColumnGeometry, type ColumnPoint } from './ColumnBar.tsx';
import type { ColumnScale } from './scale.ts';

const WIDTH = 360;
const HEIGHT = 206;
const LEFT = 38;
const RIGHT = 6;
const TOP = 22;
const BASE = 170;

interface Props {
  readonly data: readonly ColumnPoint[];
  readonly title: string;
  readonly scale: ColumnScale;
  readonly formatTick: (v: number) => string;
  readonly formatValue: (v: number) => string;
  /** O que o valor mede, depois do número: "horas por consumidor". */
  readonly valueNoun: string;
  /** Rótulo embaixo a cada tantas colunas. */
  readonly tickEvery?: number;
  /** Índice da coluna em destaque, com o valor escrito em cima. */
  readonly highlight: number | null;
}

/** Colunas com a mesma geometria do gráfico dos meses; a tabela equivalente fica com quem usa. */
export function ColumnChart({ data, title, scale, formatTick, formatValue, valueNoun, tickEvery = 1, highlight }: Props) {
  const band = (WIDTH - LEFT - RIGHT) / Math.max(1, data.length);
  const g: ColumnGeometry = {
    left: LEFT,
    band,
    barWidth: Math.min(22, band * 0.66),
    top: TOP,
    base: BASE,
    y: (v) => BASE - (v / scale.ceiling) * (BASE - TOP),
  };
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="group" aria-label={title} className="h-auto w-full overflow-visible">
      {scale.ticks.map((v, i) => (
        <g key={v}>
          <line x1={LEFT} x2={WIDTH - RIGHT} y1={g.y(v)} y2={g.y(v)} className={i === 0 ? 'stroke-ink [stroke-width:1.5]' : 'stroke-line'} />
          <text x={LEFT - 6} y={g.y(v) + 4} textAnchor="end" className={SCALE_TEXT}>{formatTick(v)}</text>
        </g>
      ))}
      {data.map((point, i) => (
        <ColumnBar
          key={point.name}
          index={i}
          point={point}
          highlight={i === highlight}
          showLabel={i % tickEvery === 0}
          g={g}
          formatValue={formatValue}
          valueNoun={valueNoun}
        />
      ))}
    </svg>
  );
}
