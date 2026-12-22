import { formatNumber } from '../../../domain/format/numbers.ts';
import type { DistributorCity } from '../../../domain/models/distributorPage.ts';
import { placeHash } from '../../../domain/rules/addresses.ts';
import { BAND_LABELS, BAND_RULE, citiesIntro } from '../../../domain/rules/distributor/cities.ts';
import { Screen } from '../../components/Screen.tsx';
import { type Column, SortableTable } from '../../components/SortableTable.tsx';
import { Note, Paragraph } from '../../components/text.tsx';
import { WithoutSheetTable } from '../WithoutSheetTable.tsx';
import type { DistributorData } from './distributorData.ts';

const COLUMNS: readonly Column<DistributorCity>[] = [
  { label: 'Cidade', numeric: false, value: (c) => c.name, render: (c) => <a href={placeHash(c.code)}>{c.name}</a> },
  { label: 'Horas por consumidor', numeric: true, value: (c) => c.hours, render: (c) => formatNumber(c.hours) },
  { label: 'Razão para a média', numeric: true, value: (c) => c.ratio, render: (c) => formatNumber(c.ratio, 2) },
  { label: 'Faixa', numeric: false, value: (c) => (c.band === null ? null : BAND_LABELS[c.band]), render: (c) => (c.band === null ? '—' : BAND_LABELS[c.band]) },
  { label: 'Dividida', numeric: false, value: (c) => (c.divided ? 'sim' : ''), render: (c) => (c.divided ? 'sim' : '') },
];

/** As cidades com ficha atendidas pela distribuidora, em ordem alfabética (não é um ranking). */
export function DistributorCitiesScreen({ data }: { data: DistributorData }) {
  const { page } = data;
  const { meanHours, withSheet, withoutSheet } = page.cities;
  const visual = (
    <div className="grid gap-10">
      {withSheet.length > 0 && (
        <SortableTable
          caption={`As ${withSheet.length} cidades com ficha atendidas pela ${page.name}`}
          columns={COLUMNS}
          rows={withSheet}
          rowKey={(c) => c.code}
          muted={(c) => c.hidden}
          initialSort={{ column: 0, direction: 'ascending' }}
          limit={{ rows: 10, showAllLabel: 'Mostrar todas as cidades' }}
        />
      )}
      <WithoutSheetTable cities={withoutSheet} />
    </div>
  );
  return (
    <Screen id="cidades" label="Cidades" icon="pino" title={`As cidades da ${page.name}`} visual={visual}>
      {citiesIntro(page.name, meanHours, page.character.periodLabel).map((line) => (
        <Paragraph key={line}>{line}</Paragraph>
      ))}
      {meanHours !== null && <Note>{BAND_RULE}</Note>}
      {withSheet.some((c) => c.hidden) && <Note>Cidades com poucos consumidores desta distribuidora aparecem sem números (—).</Note>}
    </Screen>
  );
}
