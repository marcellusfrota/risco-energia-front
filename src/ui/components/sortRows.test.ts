import { describe, expect, it } from 'vitest';
import { nextSort, sortRows } from './sortRows.ts';

const rows = [{ v: 3 }, { v: null }, { v: 1 }, { v: 2 }];

describe('ordenação', () => {
  it('vazios ficam no fim nas duas direções', () => {
    expect(sortRows(rows, (r) => r.v, true, 'ascending').map((r) => r.v)).toEqual([1, 2, 3, null]);
    expect(sortRows(rows, (r) => r.v, true, 'descending').map((r) => r.v)).toEqual([3, 2, 1, null]);
  });

  it('texto pela ordem do português', () => {
    const names = [{ v: 'Ubajara' }, { v: 'Águia' }, { v: 'Acaraú' }];
    expect(sortRows(names, (r) => r.v, false, 'ascending').map((r) => r.v)).toEqual(['Acaraú', 'Águia', 'Ubajara']);
  });

  it('alterna a direção na mesma coluna; outra coluna começa crescente', () => {
    expect(nextSort({ column: 2, direction: 'descending' }, 2)).toEqual({ column: 2, direction: 'ascending' });
    expect(nextSort({ column: 2, direction: 'ascending' }, 2)).toEqual({ column: 2, direction: 'descending' });
    expect(nextSort({ column: 2, direction: 'ascending' }, 0)).toEqual({ column: 0, direction: 'ascending' });
  });
});
