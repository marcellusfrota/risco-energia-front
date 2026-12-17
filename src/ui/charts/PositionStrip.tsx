import { type PointerEvent, useMemo, useState } from 'react';
import { formatNumber } from '../../domain/format/numbers.ts';
import type { MunicipalitySummary } from '../../domain/models/municipality.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { useTooltip } from '../components/Tooltip.tsx';
import { chartWidth, useViewportWidth } from '../hooks/viewport.ts';
import { HIGHLIGHT_TEXT, SCALE_TEXT } from './ChartTable.tsx';

interface Selected {
  readonly code: string;
  readonly name: string;
  readonly hours: number | null;
}

interface Props {
  readonly municipalities: readonly MunicipalitySummary[];
  readonly selected: Selected | null;
  /** "do Ceará", "do estado de São Paulo". */
  readonly stateOf: string;
}

const HEIGHT = 150;
const MARGIN = 10;
const BASE = 112;

type WithHours = MunicipalitySummary & { hours: number };

/** Régua das cidades: cada traço é uma cidade, pelas horas sem energia (`reguaCidades` da v1). */
export function PositionStrip({ municipalities, selected, stateOf }: Props) {
  const width = chartWidth(useViewportWidth());
  const tooltip = useTooltip();
  const [active, setActive] = useState<WithHours | null>(null);
  const cities = useMemo(
    () => municipalities.filter((m): m is WithHours => m.hours !== null),
    [municipalities],
  );
  if (cities.length === 0) return null;
  const hours = cities.map((c) => c.hours);
  const [low, high] = [Math.min(...hours), Math.max(...hours)];
  const max = Math.ceil(high / 10) * 10;
  const step = max > 60 ? 20 : 10;
  const px = (v: number) => MARGIN + (v / max) * (width - 2 * MARGIN);
  const ticks = Array.from({ length: Math.floor(max / step) + 1 }, (_, i) => i * step);
  const range = `de ${formatNumber(low)} a ${formatNumber(high)} horas por consumidor`;
  const label = selected
    ? `${selected.name}: ${formatNumber(selected.hours)} horas por consumidor. As ${cities.length} cidades vão ${range}.`
    : `Horas sem energia nas ${cities.length} cidades ${stateOf}, ${range}.`;

  // O ponteiro acha a cidade mais próxima: os traços são finos demais para mirar.
  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const v = ((((e.clientX - r.left) / r.width) * width - MARGIN) / (width - 2 * MARGIN)) * max;
    const nearest = cities.reduce((best, c) => (Math.abs(c.hours - v) < Math.abs(best.hours - v) ? c : best));
    setActive(nearest);
    tooltip.show(`${formatNumber(nearest.hours)} h`, nearest.name, e.clientX, e.clientY);
  };
  const xs = selected?.hours != null ? px(selected.hours) : null;

  return (
    <figure className="grid gap-3">
      {/* Clique na régua: atalho só para ponteiro; pelo teclado, as mesmas cidades estão nas
          listas (estado) e na tabela de cidades. */}
      <svg
        viewBox={`0 0 ${width} ${HEIGHT}`}
        role="img"
        aria-label={label}
        className="h-auto w-full cursor-pointer touch-pan-y overflow-visible"
        onPointerMove={onPointerMove}
        onPointerLeave={() => { setActive(null); tooltip.hide(); }}
        onClick={() => { if (active) window.location.hash = placeHash(active.code); }}
      >
        <line x1={MARGIN} x2={width - MARGIN} y1={BASE} y2={BASE} className="stroke-ink-2 [stroke-width:1.5]" />
        {ticks.map((v) => (
          <g key={v}>
            <line x1={px(v)} x2={px(v)} y1={BASE} y2={BASE + 5} className="stroke-ink-2 [stroke-width:1.5]" />
            <text x={px(v)} y={BASE + 26} textAnchor="middle" className={SCALE_TEXT}>{`${v} h`}</text>
          </g>
        ))}
        {cities
          .filter((c) => c.code !== selected?.code)
          .map((c) => (
            <line
              key={c.code}
              x1={px(c.hours)} x2={px(c.hours)} y1={52} y2={BASE}
              className={c.code === active?.code ? 'stroke-ink [stroke-width:3]' : 'stroke-data-support [stroke-width:2.5]'}
            />
          ))}
        {selected && xs !== null && (
          <>
            <line x1={xs} x2={xs} y1={30} y2={BASE} strokeLinecap="round" className="stroke-data [stroke-width:5]" />
            <text x={xs} y={18} textAnchor={xs < 110 ? 'start' : xs > width - 110 ? 'end' : 'middle'} className={HIGHLIGHT_TEXT}>
              {`${selected.name}: ${formatNumber(selected.hours)} h`}
            </text>
          </>
        )}
      </svg>
      <figcaption className="text-note text-ink-2">
        Cada traço é uma cidade. Passe o dedo ou o ponteiro para ver o nome; toque para abrir a cidade.
      </figcaption>
    </figure>
  );
}
