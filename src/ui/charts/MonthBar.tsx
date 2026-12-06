import { formatPercent } from '../../domain/format/numbers.ts';
import { MONTHS_LONG, MONTHS_SHORT } from '../../domain/format/months.ts';
import { useTooltipTarget } from '../hooks/useTooltipTarget.ts';
import { HIGHLIGHT_TEXT, SCALE_TEXT } from './ChartTable.tsx';

export interface MonthGeometry {
  readonly left: number;
  readonly band: number;
  readonly barWidth: number;
  readonly top: number;
  readonly base: number;
  readonly y: (v: number) => number;
}

interface Props {
  readonly index: number;
  readonly share: number;
  readonly peak: boolean;
  readonly g: MonthGeometry;
}

/** Coluna de um mês, com cantos de cima arredondados; o pico em destaque e com o valor escrito. */
export function MonthBar({ index, share, peak, g }: Props) {
  const month = MONTHS_LONG[index] ?? '';
  const tip = useTooltipTarget(formatPercent(share), `das horas sem energia em ${month}`);
  const cx = g.left + g.band * index + g.band / 2;
  const h = g.base - g.y(share);
  const r = Math.min(4, h);
  const x0 = cx - g.barWidth / 2;
  const x1 = x0 + g.barWidth;
  const top = g.base - h;
  return (
    <>
      <g tabIndex={0} role="img" aria-label={`${month}: ${formatPercent(share)} das horas`} className="group outline-none" {...tip}>
        <rect x={g.left + g.band * index} y={g.top} width={g.band} height={g.base - g.top} className="fill-transparent" />
        {h > 0 && (
          <path
            d={`M${x0},${g.base} V${top + r} Q${x0},${top} ${x0 + r},${top} H${x1 - r} Q${x1},${top} ${x1},${top + r} V${g.base} Z`}
            className={`${peak ? 'fill-data' : 'fill-data-support'} group-focus-visible:stroke-ink group-focus-visible:[stroke-width:2]`}
          />
        )}
      </g>
      <text x={cx} y={g.base + 22} textAnchor="middle" className={SCALE_TEXT}>{MONTHS_SHORT[index]}</text>
      {peak && (
        <text x={cx} y={g.y(share) - 8} textAnchor="middle" className={HIGHLIGHT_TEXT}>{formatPercent(share)}</text>
      )}
    </>
  );
}
