import { describe, expect, it } from 'vitest';
import { BATTERY_KWH, BUDGET, PRICE, QUANTITY, USE, WATTS } from '../rules/solar/limits.ts';
import { formatMoney } from './numbers.ts';
import { parseNumber, readNumber } from './typedNumber.ts';

describe('número digitado do jeito brasileiro', () => {
  it.each([
    ['0,85', 0.85], ['1.200', 1200], ['1.5', 1.5], ['1.200,50', 1200.5], ['1.234.567', 1_234_567], ['0.850', 0.85], [' 12 ', 12],
    ['R$ 0,92', 0.92], ['0', 0], [',5', 0.5], ['20 mil', 20_000], ['1,5 mil', 1500], ['R$ 20mil', 20_000],
  ])('%s é %d', (text, value) => {
    expect(parseNumber(text)).toBeCloseTo(value, 10);
  });

  it.each(['', '   ', 'abc', '-5', '1,2,3', '1..2', '12abc3', ',', '.', 'mil', '20 milhas', '300 W', '1 hora'])('%j não é número', (text) => {
    expect(parseNumber(text)).toBeNull();
  });
});

describe('número de um campo', () => {
  it.each([
    ['300 W', WATTS, 300], ['300w', WATTS, 300], ['1.200 watts', WATTS, 1200], ['5,12 kWh', BATTERY_KWH, 5.12],
    ['8h', USE.hours, 8], ['8 horas', USE.always, 8], ['20 min', USE.minutes, 20], ['20 mil reais', BUDGET, 20_000], ['R$ 0,92', PRICE, 0.92],
  ])('%s, com a unidade do próprio campo', (text, range, value) => {
    expect(readNumber(text, range)).toBe(value);
  });

  // Tirar a palavra e ficar com o número mudaria a conta sem ninguém ver.
  it.each([
    ['1,5 kW', WATTS], ['1 hora', USE.minutes], ['30 min', USE.hours], ['100 Ah', BATTERY_KWH], ['3 geladeiras', QUANTITY], ['20 milhões', BUDGET],
  ])('%s não serve: a palavra é outra', (text, range) => {
    expect(readNumber(text, range)).toBeNull();
  });

  it('fora do limite não serve, nem quantidade quebrada', () => {
    expect(readNumber('25', USE.hours)).toBeNull();
    expect(readNumber('2,7', QUANTITY)).toBeNull();
    expect(readNumber('2,0', QUANTITY)).toBe(2);
  });
});

describe('dinheiro', () => {
  it('sem centavos na conta do mês; com centavos no preço do kWh', () => {
    expect(formatMoney(215.71)).toBe('R$ 216');
    expect(formatMoney(25_884.71)).toBe('R$ 25.885');
    expect(formatMoney(0.70175, 2)).toBe('R$ 0,70');
  });
});
