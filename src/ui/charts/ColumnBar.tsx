import { useTooltipTarget } from '../hooks/useTooltipTarget.ts';
import { HIGHLIGHT_TEXT, SCALE_TEXT } from './ChartTable.tsx';

export interface ColumnPoint {
  /** Texto embaixo da coluna ("2025", "17h"). */
  readonly label: string;
  /** Nome lido pelo leitor de tela e mostrado na dica ("2025", "das 17h às 18h"). */
  readonly name: string;
  readonly value: number | null;
  /** Coluna com dado incompleto: só contorno e um asterisco no rótulo, não só a cor. */
  readonly marked?: boolean;
}

export interface ColumnGeometry {
  readonly left: number;
  readonly band: number;
  readonly barWidth: number;
  readonly top: number;
  readonly base: number;
  readonly y: (v: number) => number;
}

interface Props {
  readonly index: number;
  readonly point: ColumnPoint;
  readonly highlight: boolean;
  readonly showLabel: boolean;
  readonly g: ColumnGeometry;
  readonly formatValue: (v: number) => string;
  readonly valueNoun: string;
}

function barClass(highlight: boolean, marked: boolean): string {
  if (marked) return 'fill-paper stroke-data [stroke-dasharray:3_2] [stroke-width:1.5]';
  return highlight ? 'fill-data' : 'fill-data-support';
}

/** Uma coluna com cantos de cima arredondados; o destaque leva o valor escrito em cima. */
export function ColumnBar({ index, point, highlight, showLabel, g, formatValue, valueNoun }: Props) {
  const { value, name } = point;
  const marked = point.marked === true;
  const suffix = marked ? ', com mês sem dado' : '';
  const shown = value === null ? 'sem dado' : formatValue(value);
  const tip = useTooltipTarget(shown, `${value === null ? '' : `${valueNoun} `}(${name})${suffix}`);
  const label = value === null ? `${name}: sem dado` : `${name}: ${shown} ${valueNoun}${suffix}`;
  const cx = g.left + g.band * index + g.band / 2;
  const h = value === null ? 0 : g.base - g.y(value);
  const r = Math.min(4, h);
  const x0 = cx - g.barWidth / 2;
  const x1 = x0 + g.barWidth;
  const top = g.base - h;
  return (
    <>
      <g tabIndex={0} role="img" aria-label={label} className="group outline-none" {...tip}>
        <rect x={g.left + g.band * index} y={g.top} width={g.band} height={g.base - g.top} className="fill-transparent" />
        {h > 0 && (
          <path
            d={`M${x0},${g.base} V${top + r} Q${x0},${top} ${x0 + r},${top} H${x1 - r} Q${x1},${top} ${x1},${top + r} V${g.base} Z`}
            className={`${barClass(highlight, marked)} group-focus-visible:stroke-ink group-focus-visible:[stroke-width:2]`}
          />
        )}
      </g>
      {showLabel && (
        <text x={cx} y={g.base + 22} textAnchor="middle" className={SCALE_TEXT}>{`${point.label}${marked ? '*' : ''}`}</text>
      )}
      {highlight && value !== null && (
        <text x={cx} y={g.y(value) - 8} textAnchor="middle" className={HIGHLIGHT_TEXT}>{shown}</text>
      )}
    </>
  );
}
