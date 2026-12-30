/** Reais com dois algarismos que contam: 384 vira 380, 4.793 vira 4.800. Mais que isso a estimativa não sustenta. */
export function twoFigures(value: number): number {
  if (value < 10) return Math.round(value);
  const step = 10 ** (Math.floor(Math.log10(value)) - 1);
  return Math.round(value / step) * step;
}

/** Horas de meia em meia, na mais próxima. */
export function halfHours(hours: number): number {
  return Math.round(hours * 2) / 2;
}
