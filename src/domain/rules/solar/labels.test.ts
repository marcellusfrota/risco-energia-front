import { describe, expect, it } from 'vitest';
import { formatDecimal } from '../../format/numbers.ts';
import { batteryTime, sunlessDays, tenthsUp } from './labels.ts';

describe('números e tempos da calculadora', () => {
  it('casas decimais só quando existem', () => {
    expect(formatDecimal(5.12)).toBe('5,12');
    expect(formatDecimal(2.4)).toBe('2,4');
    expect(formatDecimal(5)).toBe('5');
    expect(formatDecimal(1200)).toBe('1.200');
    expect(formatDecimal(306.94, 0)).toBe('307');
  });

  it('a capacidade sobe para o décimo seguinte, sem somar um à toa', () => {
    expect(tenthsUp(1.884)).toBe('1,9');
    expect(tenthsUp(2)).toBe('2');
    expect(tenthsUp(0.1 + 0.2)).toBe('0,3');
  });

  it('o tempo da bateria nunca promete mais do que a conta dá', () => {
    expect(batteryTime(0.7)).toBe('menos de 1 hora');
    expect(batteryTime(1)).toBe('cerca de 1 hora');
    expect(batteryTime(3.7)).toBe('cerca de 3 horas e meia');
    expect(batteryTime(25.6)).toBe('cerca de 25 horas');
    expect(batteryTime(80)).toBe('cerca de 3 dias');
    expect(batteryTime(24 * 90)).toBe('mais de 30 dias');
  });

  it('dias sem sol, de meio em meio', () => {
    expect(sunlessDays(2.44)).toBe('cerca de 2 dias e meio');
    expect(sunlessDays(2)).toBe('cerca de 2 dias');
    expect(sunlessDays(3.9)).toBe('cerca de 4 dias');
  });
});
