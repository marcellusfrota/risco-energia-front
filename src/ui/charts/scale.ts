const LARGEST_STEP = 50;
const STEPS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, LARGEST_STEP] as const;
const MAX_INTERVALS = 5;

export interface ColumnScale {
  readonly ceiling: number;
  readonly ticks: readonly number[];
}

const round6 = (v: number) => Math.round(v * 1e6) / 1e6;

/** Escala do gráfico de colunas: o menor passo redondo que cobre `max` em até 5 intervalos. */
export function niceScale(max: number): ColumnScale {
  if (!(max > 0)) return { ceiling: 1, ticks: [0, 1] };
  const intervalsOf = (step: number) => Math.max(1, Math.ceil(max / step - 1e-9));
  const step = STEPS.find((s) => intervalsOf(s) <= MAX_INTERVALS) ?? LARGEST_STEP;
  const intervals = intervalsOf(step);
  return {
    ceiling: round6(intervals * step),
    ticks: Array.from({ length: intervals + 1 }, (_, i) => round6(i * step)),
  };
}
