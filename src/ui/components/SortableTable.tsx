import { type ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react';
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
  /** Mostra só as primeiras linhas (já ordenadas) e um botão para ver todas. */
  readonly limit?: { readonly rows: number; readonly showAllLabel: string };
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
export function SortableTable<R>({ caption, columns, rows, rowKey, muted, initialSort, limit }: Props<R>) {
  const captionId = useId();
  const announce = useAnnounce();
  const [sort, setSort] = useState(initialSort);
  const sorted = useMemo(() => {
    const column = columns[sort.column];
    return column ? sortRows(rows, column.value, column.numeric, sort.direction) : [...rows];
  }, [columns, rows, sort]);
  const [expanded, setExpanded] = useState(false);
  const firstRevealed = useRef<HTMLTableCellElement>(null);
  const cut = limit && !expanded ? limit.rows : null;
  const visible = cut === null ? sorted : sorted.slice(0, cut);

  // Ao mostrar todas, o foco vai para a primeira linha que apareceu.
  useEffect(() => {
    if (expanded) firstRevealed.current?.focus();
  }, [expanded]);

  const onSort = (index: number) => {
    const next = nextSort(sort, index);
    setSort(next);
    const label = columns[index]?.label ?? '';
    announce(`Ordenado por ${label}, ${next.direction === 'ascending' ? 'crescente' : 'decrescente'}, ${rows.length} linhas`);
  };

  return (
    <div className="grid gap-4">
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
            {visible.map((row, r) => (
              <tr key={rowKey(row)} className={muted?.(row) ? '[&_td]:text-ink-2' : ''}>
                {columns.map((c, i) => {
                  const content = c.render ? c.render(row) : c.value(row);
                  const align = c.numeric ? 'text-end' : '';
                  return i === 0 ? (
                    <th
                      key={c.label}
                      scope="row"
                      className={align}
                      ref={limit?.rows === r ? firstRevealed : undefined}
                      tabIndex={limit?.rows === r ? -1 : undefined}
                    >
                      {content}
                    </th>
                  ) : (
                    <td key={c.label} className={align}>{content}</td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {limit && cut !== null && sorted.length > cut && (
        <button
          type="button"
          onClick={() => { setExpanded(true); }}
          className="inline-flex min-h-[3.25rem] cursor-pointer items-center justify-self-start rounded-[0.9rem] border-2 border-data bg-white px-6 font-bold text-data hover:bg-data hover:text-white"
        >
          {limit.showAllLabel}
        </button>
      )}
    </div>
  );
}
