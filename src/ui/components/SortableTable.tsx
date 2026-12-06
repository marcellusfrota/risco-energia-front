import { type ReactNode, useId, useMemo, useState } from 'react';
import { useAnnounce } from './LiveAnnouncer.tsx';
import { type CellValue, nextSort, type SortState, sortRows } from './sortRows.ts';

export interface Column<R> {
  readonly label: string;
  readonly numeric: boolean;
  /** Valor bruto, usado para ordenar. */
  readonly value: (row: R) => CellValue;
  /** Como mostrar (o padrão é o próprio valor). */
  readonly render?: (row: R) => ReactNode;
}

interface Props<R> {
  readonly caption: string;
  readonly columns: readonly Column<R>[];
  readonly rows: readonly R[];
  readonly rowKey: (row: R) => string;
  readonly muted?: (row: R) => boolean;
  readonly initialSort: SortState;
}

function SortIcon({ direction }: { direction: SortState['direction'] | null }) {
  const state = direction === null ? 'opacity-30' : direction === 'descending' ? 'rotate-180' : '';
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className={`size-3 ${state}`}>
      <path d="M6 2 L10 8 H2 Z" fill="currentColor" />
    </svg>
  );
}

/** Tabela com cabeçalhos que ordenam (botões, `aria-sort`, aviso ao leitor de tela). */
export function SortableTable<R>({ caption, columns, rows, rowKey, muted, initialSort }: Props<R>) {
  const captionId = useId();
  const announce = useAnnounce();
  const [sort, setSort] = useState(initialSort);
  const sorted = useMemo(() => {
    const column = columns[sort.column];
    return column ? sortRows(rows, column.value, column.numeric, sort.direction) : [...rows];
  }, [columns, rows, sort]);

  const onSort = (index: number) => {
    const next = nextSort(sort, index);
    setSort(next);
    const label = columns[index]?.label ?? '';
    announce(`Ordenado por ${label}, ${next.direction === 'ascending' ? 'crescente' : 'decrescente'}, ${rows.length} linhas`);
  };

  return (
    <div role="region" tabIndex={0} aria-labelledby={captionId} className="overflow-x-auto rounded-card border border-line bg-white">
      <table>
        <caption id={captionId}>
          {caption}
          {/* Descrição dos botões dos cabeçalhos (aria-describedby lê texto oculto). */}
          <span id={`${captionId}-sortable`} hidden>
            Ordenável
          </span>
        </caption>
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th key={c.label} scope="col" aria-sort={sort.column === i ? sort.direction : undefined} className={c.numeric ? 'text-end' : ''}>
                <button
                  type="button"
                  aria-describedby={`${captionId}-sortable`}
                  onClick={() => { onSort(i); }}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-[0.35rem] border-0 bg-transparent p-0 text-[1rem] font-bold text-inherit"
                >
                  {c.label}
                  <SortIcon direction={sort.column === i ? sort.direction : null} />
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={rowKey(row)} className={muted?.(row) ? '[&_td]:text-ink-2' : ''}>
              {columns.map((c, i) => {
                const content = c.render ? c.render(row) : c.value(row);
                const align = c.numeric ? 'text-end' : '';
                return i === 0 ? (
                  <th key={c.label} scope="row" className={align}>{content}</th>
                ) : (
                  <td key={c.label} className={align}>{content}</td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
