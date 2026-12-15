import { formatNumber } from '../format/numbers.ts';

/** Faixas de cor do mapa (D-044): quintis, cada faixa com cerca de 1/5 das cidades. */
export const MAP_CLASSES = 5;

/**
 * Cortes entre as faixas: quantis com interpolação linear, arredondados a 0,1 h para que a
 * legenda e a classificação usem o mesmo número.
 */
export function mapBreaks(values: readonly number[], classes = MAP_CLASSES): number[] {
  if (values.length === 0) return [];
  const sorted = [...values].sort((a, b) => a - b);
  const at = (i: number) => sorted[i] ?? 0;
  return Array.from({ length: classes - 1 }, (_, k) => {
    const position = ((k + 1) / classes) * (sorted.length - 1);
    const low = Math.floor(position);
    const value = at(low) + (at(Math.ceil(position)) - at(low)) * (position - low);
    return Math.round(value * 10) / 10;
  });
}

/** Faixa de 0 a `breaks.length`: quantos cortes o valor ultrapassa. Igual ao corte fica embaixo. */
export function classOf(value: number, breaks: readonly number[]): number {
  return breaks.filter((cut) => value > cut).length;
}

/** "até 11,1 h", "11,1 a 14,3 h", …, "mais de 24,9 h". */
export function classLabels(breaks: readonly number[]): string[] {
  const h = (x: number) => `${formatNumber(x)} h`;
  const first = breaks[0];
  const last = breaks[breaks.length - 1];
  if (first === undefined || last === undefined) return [];
  const middle = breaks.slice(1).map((cut, i) => `${formatNumber(breaks[i])} a ${h(cut)}`);
  return [`até ${h(first)}`, ...middle, `mais de ${h(last)}`];
}
