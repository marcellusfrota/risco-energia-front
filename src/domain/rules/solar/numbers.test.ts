import { describe, expect, it } from 'vitest';
import { formatMoney, parseNumber } from './numbers.ts';

describe('número digitado do jeito brasileiro', () => {
  it.each([
    ['0,85', 0.85], ['1.200', 1200], ['1.5', 1.5], ['1.200,50', 1200.5], ['1.234.567', 1_234_567], ['0.850', 0.85], [' 12 ', 12],
    ['R$ 0,92', 0.92], ['300 W', 300], ['0', 0], [',5', 0.5],
  ])('%s é %d', (text, value) => {
    expect(parseNumber(text)).toBeCloseTo(value, 10);
  });

  it.each(['', '   ', 'abc', '-5', '1,2,3', '1..2', '12abc3', ',', '.'])('%j não é número', (text) => {
    expect(parseNumber(text)).toBeNull();
  });
});

describe('dinheiro', () => {
  it('sem centavos na conta do mês; com centavos no preço do kWh', () => {
    expect(formatMoney(215.71)).toBe('R$ 216');
    expect(formatMoney(25_884.71)).toBe('R$ 25.885');
    expect(formatMoney(0.70175, 2)).toBe('R$ 0,70');
  });
});
