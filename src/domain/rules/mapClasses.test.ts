import { describe, expect, it } from 'vitest';
import { classLabels, classOf, mapBreaks } from './mapClasses.ts';

describe('faixas do mapa', () => {
  it('cortes por quintil, com interpolação linear e arredondados a 0,1', () => {
    expect(mapBreaks([1, 2, 3, 4, 5, 6])).toEqual([2, 3, 4, 5]);
    expect(mapBreaks([5, 10, 20, 60, 13.37, 7.21, 30, 16.05, 11, 9])).toEqual([8.6, 10.6, 14.4, 22]);
  });

  it('sem valores, sem cortes', () => {
    expect(mapBreaks([])).toEqual([]);
  });

  it('a faixa conta os cortes ultrapassados; o valor igual ao corte fica embaixo', () => {
    const breaks = [11.1, 14.3, 17.5, 24.9];
    expect(classOf(5, breaks)).toBe(0);
    expect(classOf(11.1, breaks)).toBe(0);
    expect(classOf(11.2, breaks)).toBe(1);
    expect(classOf(24.9, breaks)).toBe(3);
    expect(classOf(60.1, breaks)).toBe(4);
  });

  it('rótulos da legenda em pt-BR', () => {
    expect(classLabels([11.1, 14.3, 17.5, 24.9])).toEqual([
      'até 11,1 h', '11,1 a 14,3 h', '14,3 a 17,5 h', '17,5 a 24,9 h', 'mais de 24,9 h',
    ]);
  });
});
