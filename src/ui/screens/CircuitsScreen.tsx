import { formatChance, formatInteger, formatNumber } from '../../domain/format/numbers.ts';
import { plural } from '../../domain/format/text.ts';
import type { Circuit, Municipality } from '../../domain/models/municipality.ts';
import { Screen } from '../components/Screen.tsx';
import { type Column, SortableTable } from '../components/SortableTable.tsx';
import { Note, Paragraph } from '../components/text.tsx';

/** Circuito oculto: só o código; os números ficam vazios (LGPD). */
const shown = <T,>(c: Circuit, value: T): T | null => (c.hidden ? null : value);

const COLUMNS: readonly Column<Circuit>[] = [
  { label: 'Circuito', numeric: false, value: (c) => c.code },
  { label: 'Consumidores', numeric: true, value: (c) => shown(c, c.customers), render: (c) => formatInteger(shown(c, c.customers)) },
  { label: 'Horas por consumidor', numeric: true, value: (c) => shown(c, c.hours), render: (c) => formatNumber(shown(c, c.hours)) },
  { label: 'Chance na semana', numeric: true, value: (c) => shown(c, c.chances.week), render: (c) => formatChance(shown(c, c.chances.week)) },
  { label: 'Chance no mês', numeric: true, value: (c) => shown(c, c.chances.month), render: (c) => formatChance(shown(c, c.chances.month)) },
];

export function CircuitsScreen({ place, minCustomers }: { place: Municipality; minCustomers: number }) {
  const n = place.circuitCount;
  const hidden = place.circuits.filter((c) => c.hidden).length;
  return (
    <Screen
      id="circuitos"
      label="Circuitos"
      icon="poste"
      title={`${n} ${plural(n, 'circuito atende', 'circuitos atendem')} ${place.name}`}
      visual={
        <SortableTable
          caption={`Circuitos que atendem ${place.name}`}
          columns={COLUMNS}
          rows={place.circuits}
          rowKey={(c) => c.code}
          muted={(c) => c.hidden}
          initialSort={{ column: 2, direction: 'descending' }}
          limit={{ rows: 10, showAllLabel: 'Mostrar todos os circuitos' }}
        />
      }
    >
      <Paragraph>
        Cada endereço recebe energia de um circuito da rede. Na mesma cidade, um circuito pode ter muito mais horas
        sem energia que outro.
      </Paragraph>
      {hidden > 0 && (
        <Note>
          {`${hidden} ${plural(hidden, 'circuito tem', 'circuitos têm')} menos de ${minCustomers} consumidores e ` +
            `${plural(hidden, 'aparece', 'aparecem')} sem números, para não expor dados quase individuais.`}
        </Note>
      )}
    </Screen>
  );
}
