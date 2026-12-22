import { describe, expect, it } from 'vitest';
import { niceScale } from './scale.ts';

describe('escala do gráfico de colunas', () => {
  it('menor passo redondo que cobre o maior valor em até 5 intervalos', () => {
    expect(niceScale(22.8)).toEqual({ ceiling: 25, ticks: [0, 5, 10, 15, 20, 25] });
    expect(niceScale(10.9)).toEqual({ ceiling: 15, ticks: [0, 5, 10, 15] });
    expect(niceScale(0.084)).toEqual({ ceiling: 0.1, ticks: [0, 0.02, 0.04, 0.06, 0.08, 0.1] });
  });

  it('valor que cai em cima de um passo não ganha um intervalo a mais', () => {
    expect(niceScale(0.1)).toEqual({ ceiling: 0.1, ticks: [0, 0.02, 0.04, 0.06, 0.08, 0.1] });
  });

  it('sem valor positivo, escala de 0 a 1', () => {
    expect(niceScale(0)).toEqual({ ceiling: 1, ticks: [0, 1] });
  });
});
