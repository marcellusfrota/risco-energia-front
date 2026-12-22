import type { CityWithoutSheet } from '../../domain/models/withoutSheet.ts';
import { plural } from '../../domain/format/text.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { REASON_LABELS } from '../../domain/rules/withoutSheet.ts';
import { type Column, SortableTable } from '../components/SortableTable.tsx';

const COLUMNS: readonly Column<CityWithoutSheet>[] = [
  { label: 'Cidade', numeric: false, value: (c) => c.name, render: (c) => <a href={placeHash(c.code)}>{c.name}</a> },
  { label: 'Motivo', numeric: false, value: (c) => REASON_LABELS[c.reason] },
];

/** Na tela "Tabela" do estado: as cidades sem ficha própria, em ordem alfabética, com o motivo. */
export function WithoutSheetTable({ cities }: { cities: readonly CityWithoutSheet[] }) {
  if (cities.length === 0) return null;
  return (
    <SortableTable
      caption={plural(cities.length, 'A cidade sem ficha própria', `As ${cities.length} cidades sem ficha própria`)}
      columns={COLUMNS}
      rows={cities}
      rowKey={(c) => c.code}
      initialSort={{ column: 0, direction: 'ascending' }}
      limit={{ rows: 10, showAllLabel: 'Mostrar todas as cidades sem ficha' }}
    />
  );
}
