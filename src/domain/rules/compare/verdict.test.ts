import { describe, expect, it } from 'vitest';
import { verdictOf } from './verdict.ts';

describe('tamanho da diferença, sobre a maior', () => {
  it.each([
    [10, 8.01, 'close'],
    [10, 8, 'some'],
    [10, 5.01, 'some'],
    [10, 5, 'large'],
    [3, 0, 'large'],
    [0, 0, 'close'],
    [4.9, 4.9, 'close'],
  ] as const)('%s e %s horas: %s, nas duas ordens', (first, second, verdict) => {
    expect(verdictOf(first, second)).toBe(verdict);
    expect(verdictOf(second, first)).toBe(verdict);
  });

  it('não erra o corte pela conta com casas decimais', () => {
    // 1 - 0,8 dá 0,19999999999999996 no computador.
    expect(verdictOf(1, 0.8)).toBe('some');
    expect(verdictOf(0.1 + 0.2, 0.15)).toBe('large');
  });
});
