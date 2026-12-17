import { type PointerEvent, useMemo, useState } from 'react';
import { formatNumber } from '../../domain/format/numbers.ts';
import type { MunicipalitySummary } from '../../domain/models/municipality.ts';
import type { StateRef } from '../../domain/models/states.ts';
import type { CityWithoutSheet } from '../../domain/models/withoutSheet.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { classLabels, classOf, mapBreaks } from '../../domain/rules/mapClasses.ts';
import { rankFromEnd } from '../../domain/rules/position.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { REASON_LABELS } from '../../domain/rules/withoutSheet.ts';
import { useTooltip } from '../components/Tooltip.tsx';
import { MapLegend } from './MapLegend.tsx';
import geometry from './maps/ceara.json';

/** Cores das faixas, da menor para a maior. Classes inteiras, para o Tailwind achá-las. */
const FILLS = ['fill-map-1', 'fill-map-2', 'fill-map-3', 'fill-map-4', 'fill-map-5'] as const;
const BORDER = 'stroke-paper [stroke-width:1] [vector-effect:non-scaling-stroke]';
const HATCH_ID = 'mapa-sem-ficha';
/** Período da hachura em unidades da malha (escala 0,0001): cerca de 3 a 6 px na tela. */
const HATCH_SIZE = 450;

type WithHours = MunicipalitySummary & { hours: number };

interface Props {
  readonly state: StateRef;
  /** Meses da ficha, para a descrição do mapa. */
  readonly months: number;
  readonly municipalities: readonly MunicipalitySummary[];
  /** Cidades sem ficha própria: hachuradas, com o motivo na dica e a página delas no clique. */
  readonly withoutSheet: readonly CityWithoutSheet[];
}

const codeAt = (target: EventTarget) =>
  target instanceof Element ? (target.closest('[data-code]')?.getAttribute('data-code') ?? null) : null;

/**
 * Mapa do estado (D-044): cada cidade pintada pela faixa de horas sem energia; as sem ficha,
 * hachuradas. O ponteiro mostra a dica e o clique abre a cidade; pelo teclado, as mesmas cidades
 * estão nas tabelas da tela "Tabela".
 */
export default function StateMap({ state, months, municipalities, withoutSheet }: Props) {
  const tooltip = useTooltip();
  const [active, setActive] = useState<string | null>(null);
  const cities = useMemo(
    () => new Map(municipalities.filter((m): m is WithHours => m.hours !== null).map((m) => [m.code, m])),
    [municipalities],
  );
  const reasons = useMemo(() => new Map(withoutSheet.map((c) => [c.code, c.reason])), [withoutSheet]);
  const breaks = useMemo(() => mapBreaks([...cities.values()].map((m) => m.hours)), [cities]);
  const labels = classLabels(breaks);
  const missing = geometry.municipalities.filter((g) => !cities.has(g.code)).length;
  const label =
    `Mapa das cidades ${statePhrases(state).of} pelas horas sem energia por consumidor em ${months} meses, ` +
    `em ${labels.length} faixas: ${labels.join('; ')}. ${missing} cidades sem ficha própria. ` +
    'A tabela de cidades traz os mesmos números.';

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    const code = codeAt(e.target);
    const shape = geometry.municipalities.find((g) => g.code === code);
    if (!shape) {
      setActive(null);
      tooltip.hide();
      return;
    }
    setActive(shape.code);
    const city = cities.get(shape.code);
    if (!city) {
      const reason = reasons.get(shape.code);
      const label = reason ? `${shape.name} · ${REASON_LABELS[reason]}` : shape.name;
      tooltip.show('sem ficha própria', label, e.clientX, e.clientY);
      return;
    }
    const { rank, side } = rankFromEnd(city.position, municipalities.length);
    tooltip.show(`${formatNumber(city.hours)} h`, `${city.name} · ${rank}ª com ${side} horas`, e.clientX, e.clientY);
  };
  const highlighted = geometry.municipalities.find((g) => g.code === active);

  return (
    <figure className="grid gap-4">
      <svg
        viewBox={geometry.viewBox}
        role="img"
        aria-label={label}
        className="h-auto max-h-[65svh] w-full cursor-pointer touch-pan-y"
        onPointerMove={onPointerMove}
        onPointerLeave={() => { setActive(null); tooltip.hide(); }}
        onClick={(e) => {
          const code = codeAt(e.target);
          if (code !== null && (cities.has(code) || reasons.has(code))) window.location.hash = placeHash(code);
        }}
      >
        <defs>
          <pattern id={HATCH_ID} width={HATCH_SIZE} height={HATCH_SIZE} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={HATCH_SIZE} height={HATCH_SIZE} className="fill-paper" />
            <rect width={HATCH_SIZE / 2} height={HATCH_SIZE} className="fill-map-none" />
          </pattern>
        </defs>
        <g transform={geometry.transform}>
          {geometry.municipalities.map((g) => {
            const city = cities.get(g.code);
            const fill = city ? FILLS[classOf(city.hours, breaks)] : undefined;
            return (
              <path key={g.code} d={g.d} data-code={g.code} fill={fill ? undefined : `url(#${HATCH_ID})`} className={`${fill ?? ''} ${BORDER}`} />
            );
          })}
          {highlighted && (
            <path d={highlighted.d} className="pointer-events-none fill-none stroke-ink [stroke-width:2.5] [vector-effect:non-scaling-stroke]" />
          )}
        </g>
      </svg>
      <MapLegend labels={labels} missing={missing} />
    </figure>
  );
}
