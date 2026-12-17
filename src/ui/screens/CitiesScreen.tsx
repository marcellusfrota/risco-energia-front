import { formatInteger, formatNumber, formatPercent } from '../../domain/format/numbers.ts';
import { plural } from '../../domain/format/text.ts';
import type { MunicipalitySummary } from '../../domain/models/municipality.ts';
import type { StateRef } from '../../domain/models/states.ts';
import type { CityWithoutSheet } from '../../domain/models/withoutSheet.ts';
import { placeHash } from '../../domain/rules/addresses.ts';
import { statePhrases } from '../../domain/rules/states.ts';
import { Screen } from '../components/Screen.tsx';
import { type Column, SortableTable } from '../components/SortableTable.tsx';
import { Paragraph } from '../components/text.tsx';
import { WithoutSheetTable } from './WithoutSheetTable.tsx';

const COLUMNS: readonly Column<MunicipalitySummary>[] = [
  { label: 'Cidade', numeric: false, value: (m) => m.name, render: (m) => <a href={placeHash(m.code)}>{m.name}</a> },
  { label: 'Consumidores', numeric: true, value: (m) => m.customers, render: (m) => formatInteger(m.customers) },
  { label: 'Horas por consumidor', numeric: true, value: (m) => m.hours, render: (m) => formatNumber(m.hours) },
  { label: 'Chance na semana', numeric: true, value: (m) => m.chances.week, render: (m) => formatPercent(m.chances.week) },
  { label: 'Chance no mês', numeric: true, value: (m) => m.chances.month, render: (m) => formatPercent(m.chances.month) },
];

interface Props {
  readonly state: StateRef;
  readonly municipalities: readonly MunicipalitySummary[];
  readonly withoutSheet: readonly CityWithoutSheet[];
}

/** No estado, a tela de circuitos vira a tabela das cidades; as sem ficha vêm numa segunda tabela. */
export function CitiesScreen({ state, municipalities, withoutSheet }: Props) {
  const count = municipalities.length;
  const others = withoutSheet.length;
  return (
    <Screen
      id="circuitos"
      label="Todas as cidades"
      icon="tabela"
      title={`As ${count} cidades com ficha própria ${statePhrases(state).in}`}
      visual={
        <div className="grid gap-10">
          <SortableTable
            caption={`As ${count} cidades com ficha própria`}
            columns={COLUMNS}
            rows={municipalities}
            rowKey={(m) => m.code}
            initialSort={{ column: 2, direction: 'descending' }}
            limit={{ rows: 10, showAllLabel: 'Mostrar todas as cidades' }}
          />
          <WithoutSheetTable cities={withoutSheet} />
        </div>
      }
    >
      <Paragraph>
        A tabela começa pelas 10 cidades com mais horas. Toque no nome para ver a história da cidade. Os cabeçalhos
        ordenam a tabela.
      </Paragraph>
      {others > 0 && (
        <Paragraph>
          {`${plural(others, 'Uma cidade não tem', `Outras ${others} cidades não têm`)} ficha própria; a segunda tabela diz por quê.`}
        </Paragraph>
      )}
    </Screen>
  );
}
