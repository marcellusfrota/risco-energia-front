import { type PointerEvent, use, useMemo, useState } from 'react';
import { formatNumber } from '../../domain/format/numbers.ts';
import type { MunicipalitySummary } from '../../domain/models/municipality.ts';
import type { StateRef } from '../../domain/models/states.ts';
import type { CityWithoutSheet } from '../../domain/models/withoutSheet.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { classLabels, classOf, mapBreaks } from '../../domain/rules/mapClasses.ts';
import { rankFromEnd } from '../../domain/rules/position.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { REASON_LABELS } from '../../domain/rules/withoutSheet.ts';
import { Note } from '../components/text.tsx';
import { useTooltip } from '../components/Tooltip.tsx';
import { MapLegend } from './MapLegend.tsx';
import { type Geometry, hatchSize, loadGeometry } from './maps/geometry.ts';

/** Cores das faixas, da menor para a maior. Classes inteiras, para o Tailwind achá-las. */
const FILLS = ['fill-map-1', 'fill-map-2', 'fill-map-3', 'fill-map-4', 'fill-map-5'] as const;
const BORDER = 'stroke-paper [stroke-width:1] [vector-effect:non-scaling-stroke]';
const HATCH_ID = 'mapa-sem-ficha';

type WithHours = MunicipalitySummary & { hours: number };

const codeAt = (target: EventTarget) =>
  target instanceof Element ? (target.closest('[data-code]')?.getAttribute('data-code') ?? null) : null;

interface Props {
  readonly state: StateRef;
  /** Meses da ficha, para a descrição do mapa. */
  readonly months: number;
  readonly municipalities: readonly MunicipalitySummary[];
  /** Cidades sem ficha própria: hachuradas, com o motivo na dica e a página delas no clique. */
  readonly withoutSheet: readonly CityWithoutSheet[];
}

/** Lê a malha do estado (o `Suspense` da tela espera) e desenha o mapa; sem malha, avisa. */
export default function StateMap(props: Props) {
  const geometry = use(loadGeometry(props.state.code));
  if (geometry === null) {
    return <Note>O mapa deste estado ainda não está disponível. A tabela de cidades traz os mesmos números.</Note>;
  }
  return <MapFigure {...props} geometry={geometry} />;
}

/**
 * Mapa do estado (D-044): cada cidade pintada pela faixa de horas sem energia; as sem ficha,
 * hachuradas. O ponteiro mostra a dica e o clique abre a cidade; pelo teclado, as mesmas cidades
 * estão nas tabelas da tela "Tabela".
 */
function MapFigure({ state, months, municipalities, withoutSheet, geometry }: Props & { readonly geometry: Geometry }) {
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
  const hatch = hatchSize(geometry.viewBox);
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
      tooltip.show('sem ficha própria', reason ? `${shape.name} · ${REASON_LABELS[reason]}` : shape.name, e.clientX, e.clientY);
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
          <pattern id={HATCH_ID} width={hatch} height={hatch} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={hatch} height={hatch} className="fill-paper" />
            <rect width={hatch / 2} height={hatch} className="fill-map-none" />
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
