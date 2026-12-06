import { formatNumber } from '../../domain/format/numbers.ts';
import type { ScenarioRange } from '../../domain/models/season.ts';
import { useTooltipTarget } from '../hooks/useTooltipTarget.ts';

export const ROW = 64;
const TOP_GAP = 30;
const BAR = 20;
export const LEFT = 4;

interface Props {
  readonly name: string;
  readonly reference: boolean;
  readonly range: ScenarioRange;
  readonly y0: number;
  readonly width: number;
  readonly px: (v: number) => number;
}

/** Barra arredondada só na ponta direita, ancorada no zero. */
function barPath(w: number, top: number): string {
  const r = Math.min(4, w, BAR / 2);
  const right = LEFT + w;
  return `M${LEFT},${top} H${right - r} Q${right},${top} ${right},${top + r} V${top + BAR - r} Q${right},${top + BAR} ${right - r},${top + BAR} H${LEFT} Z`;
}

/** Um cenário: nome, barra do valor central, faixa provável e o valor escrito ao lado. */
export function ScenarioRow({ name, reference, range, y0, width, px }: Props) {
  const central = range.central ?? 0;
  const { low, high } = range;
  const tip = useTooltipTarget(
    `${formatNumber(range.central)} h`,
    `${name}: provavelmente de ${formatNumber(low)} a ${formatNumber(high)} h`,
  );
  const top = y0 + TOP_GAP;
  const middle = top + BAR / 2;
  const w = Math.max(0, px(central) - LEFT);
  const showRange = low !== null && high !== null && high - low > 0.05;
  const uncertainty = 'stroke-ink [stroke-width:2]';
  return (
    <g
      tabIndex={0}
      role="img"
      aria-label={`${name}: ${formatNumber(range.central)} horas, provavelmente de ${formatNumber(low)} a ${formatNumber(high)}`}
      className="group outline-none"
      {...tip}
    >
      <rect x={0} y={y0} width={width} height={ROW} className="fill-transparent" />
      <text x={LEFT} y={y0 + 20} className="fill-ink text-[16px] font-bold">{name}</text>
      {w > 0 && (
        <path
          d={barPath(w, top)}
          className={`${reference ? 'fill-data-support' : 'fill-data'} group-focus-visible:stroke-ink group-focus-visible:[stroke-width:2]`}
        />
      )}
      {showRange && (
        <>
          <line x1={px(low)} x2={px(high)} y1={middle} y2={middle} strokeLinecap="round" className={uncertainty} />
          {[low, high].map((v, i) => (
            <line key={i} x1={px(v)} x2={px(v)} y1={middle - 7} y2={middle + 7} strokeLinecap="round" className={uncertainty} />
          ))}
        </>
      )}
      <text x={px(Math.max(central, high ?? central)) + 8} y={middle + 6} className="fill-ink text-[16px] font-bold">
        {`${formatNumber(range.central)} h`}
      </text>
    </g>
  );
}
