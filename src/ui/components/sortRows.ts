import { compareNames } from '../../domain/format/text.ts';

export type SortDirection = 'ascending' | 'descending';
export type CellValue = string | number | null;

export interface SortState {
  readonly column: number;
  readonly direction: SortDirection;
}

/** Ordena pela coluna; vazios sempre no fim, em qualquer direção (como a v1). */
export function sortRows<R>(
  rows: readonly R[],
  value: (row: R) => CellValue,
  numeric: boolean,
  direction: SortDirection,
): R[] {
  const factor = direction === 'ascending' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const va = value(a);
    const vb = value(b);
    if (va === null || vb === null) return Number(va === null) - Number(vb === null);
    const order = numeric ? Number(va) - Number(vb) : compareNames(String(va), String(vb));
    return factor * order;
  });
}

/** Clicar alterna crescente e decrescente; outra coluna começa crescente. */
export function nextSort(current: SortState, column: number): SortState {
  const ascending = current.column === column && current.direction === 'ascending';
  return { column, direction: ascending ? 'descending' : 'ascending' };
}
