/** Para cima, sem que a sobra do ponto flutuante (3,0000000004) vire mais um. */
export function roundUp(value: number): number {
  return Math.ceil(value - 1e-9);
}
