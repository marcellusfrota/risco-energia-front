import { formatInteger } from '../../../domain/format/numbers.ts';
import type { YearQuality } from '../../../domain/models/distributorData.ts';
import { accuracySentence, freshnessSentences, per100, qualitySentence } from '../../../domain/rules/distributor/openData.ts';
import { Screen } from '../../components/Screen.tsx';
import { type Column, SortableTable } from '../../components/SortableTable.tsx';
import { Paragraph } from '../../components/text.tsx';
import type { DistributorData } from './distributorData.ts';

/** Primeiro ano da série; vale quando a distribuidora ainda não tem anos publicados. */
const SERIES_START = 2018;

const share = (pick: (y: YearQuality) => number) => (y: YearQuality) => per100(pick(y), y.read);

const COLUMNS: readonly Column<YearQuality>[] = [
  { label: 'Ano', numeric: true, value: (y) => y.year },
  { label: 'Lidos', numeric: true, value: (y) => y.read, render: (y) => formatInteger(y.read) },
  { label: 'Quase repetidos', numeric: true, value: share((y) => y.nearDuplicates) },
  { label: 'Sem circuito único', numeric: true, value: share((y) => y.withoutSingleCircuit) },
  { label: 'Mantidos', numeric: true, value: share((y) => y.kept) },
  { label: 'Causas sem grupo', numeric: true, value: (y) => y.causesWithoutGroup, render: (y) => formatInteger(y.causesWithoutGroup) },
  { label: 'Códigos repetidos', numeric: true, value: (y) => y.repeatedCodes, render: (y) => formatInteger(y.repeatedCodes) },
];

/** Até quando vão os dados, o que sobra dos registros e quanto o município informado acerta. */
export function OpenDataScreen({ data }: { data: DistributorData }) {
  const { dataQuality: quality, series } = data.page;
  const last = quality.byYear.at(-1);
  const accuracy = accuracySentence(quality.municipalityAccuracy);
  const lines = [
    ...freshnessSentences(quality, series.years[0]?.year ?? SERIES_START),
    last === undefined ? 'Ainda não há registros por ano para mostrar.' : qualitySentence(last),
    ...(accuracy === null ? [] : [accuracy]),
  ];
  const visual =
    quality.byYear.length === 0 ? undefined : (
      <SortableTable
        caption="Os registros de cada ano, de cada 100 lidos"
        columns={COLUMNS}
        rows={quality.byYear}
        rowKey={(y) => String(y.year)}
        initialSort={{ column: 0, direction: 'ascending' }}
      />
    );
  return (
    <Screen id="dados" label="Dados abertos" icon="tabela" title="Quanto dá para confiar nos dados abertos" visual={visual}>
      {lines.map((line) => (
        <Paragraph key={line}>{line}</Paragraph>
      ))}
    </Screen>
  );
}
