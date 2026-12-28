import { formatInteger } from '../../../domain/format/numbers.ts';
import type { YearQuality } from '../../../domain/models/distributorData.ts';
import {
  accuracySentence,
  formatPer100,
  freshnessSentences,
  hasShortCut,
  qualitySentence,
} from '../../../domain/rules/distributor/openData.ts';
import { Screen } from '../../components/Screen.tsx';
import { type Column, SortableTable } from '../../components/SortableTable.tsx';
import { Paragraph } from '../../components/text.tsx';
import type { DistributorData } from './distributorData.ts';

/** Primeiro ano da série; vale quando a distribuidora ainda não tem anos publicados. */
const SERIES_START = 2018;

/** Coluna "de cada 100 lidos": ordena pela fração exata e mostra o inteiro escrito por `formatPer100`. */
function shareColumn(label: string, pick: (y: YearQuality) => number | null): Column<YearQuality> {
  return {
    label,
    numeric: true,
    value: (y) => {
      const part = pick(y);
      return part === null || y.read === 0 ? null : part / y.read;
    },
    render: (y) => formatPer100(pick(y), y.read),
  };
}

const columnsOf = (withShort: boolean): readonly Column<YearQuality>[] => [
  { label: 'Ano', numeric: true, value: (y) => y.year },
  { label: 'Lidos', numeric: true, value: (y) => y.read, render: (y) => formatInteger(y.read) },
  shareColumn('Quase repetidos', (y) => y.nearDuplicates),
  ...(withShort ? [shareColumn('Menos de 3 minutos', (y) => y.shortSegments)] : []),
  shareColumn('Sem circuito único', (y) => y.withoutSingleCircuit),
  shareColumn('Mantidos', (y) => y.kept),
  shareColumn('Causas sem grupo', (y) => y.causesWithoutGroup),
  shareColumn('Códigos repetidos', (y) => y.repeatedCodes),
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
        columns={columnsOf(hasShortCut(quality))}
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
