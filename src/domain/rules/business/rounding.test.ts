import { describe, expect, it } from 'vitest';
import { halfHours, twoFigures } from './rounding.ts';

describe('arredondar para a tela', () => {
  it.each([[384.4, 380], [4793, 4800], [995, 1000], [1_249_000, 1_200_000], [96, 96], [9.6, 10], [3.2, 3], [0.4, 0]])(
    '%d reais viram %d', (value, shown) => { expect(twoFigures(value)).toBe(shown); },
  );

  it.each([[2.004, 2], [1.68, 1.5], [1.76, 2], [0.3, 0.5], [0.24, 0], [25, 25]])(
    '%d horas viram %d', (value, shown) => { expect(halfHours(value)).toBe(shown); },
  );
});
