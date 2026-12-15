import { formatInteger, formatNumber, formatPercent } from '../../domain/format/numbers.ts';
import type { MunicipalitySummary } from '../../domain/models/municipality.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { Screen } from '../components/Screen.tsx';
import { type Column, SortableTable } from '../components/SortableTable.tsx';
import { Paragraph } from '../components/text.tsx';

const COLUMNS: readonly Column<MunicipalitySummary>[] = [
  { label: 'Cidade', numeric: false, value: (m) => m.name, render: (m) => <a href={placeHash(m.code)}>{m.name}</a> },
  { label: 'Consumidores', numeric: true, value: (m) => m.customers, render: (m) => formatInteger(m.customers) },
  { label: 'Horas por consumidor', numeric: true, value: (m) => m.hours, render: (m) => formatNumber(m.hours) },
  { label: 'Chance na semana', numeric: true, value: (m) => m.chances.week, render: (m) => formatPercent(m.chances.week) },
  { label: 'Chance no mês', numeric: true, value: (m) => m.chances.month, render: (m) => formatPercent(m.chances.month) },
];

/** No estado, a tela de circuitos vira a tabela de todas as cidades. */
export function CitiesScreen({ municipalities, count }: { municipalities: readonly MunicipalitySummary[]; count: number }) {
  return (
    <Screen
      id="circuitos"
      label="Todas as cidades"
      icon="tabela"
      title={`As ${count} cidades do Ceará`}
      visual={
        <SortableTable
          caption={`As ${count} cidades`}
          columns={COLUMNS}
          rows={municipalities}
          rowKey={(m) => m.code}
          initialSort={{ column: 2, direction: 'descending' }}
          limit={{ rows: 10, showAllLabel: 'Mostrar todas as cidades' }}
        />
      }
    >
      <Paragraph>
        A tabela começa pelas 10 cidades com mais horas. Toque no nome para ver a história da cidade. Os cabeçalhos
        ordenam a tabela.
      </Paragraph>
    </Screen>
  );
}
