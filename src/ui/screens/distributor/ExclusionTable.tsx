import { formatShare } from '../../../domain/format/numbers.ts';
import { capitalize } from '../../../domain/format/text.ts';
import type { DistributorSeries, ExclusionShares } from '../../../domain/models/distributorSeries.ts';
import { EXCLUSION_LABELS, EXCLUSION_ORDER } from '../../../domain/rules/distributor/extremes.ts';
import { recentPeriodLabel } from '../../../domain/rules/distributor/series.ts';
import { ChartTable, NUM } from '../../charts/ChartTable.tsx';
import { Note } from '../../components/text.tsx';

interface Row {
  readonly key: string;
  readonly label: string;
  readonly exclusions: ExclusionShares | null;
}

/** Os anos entram só se algum trouxer os motivos (os códigos antigos ainda não foram confirmados). */
function rowsOf({ years, recent }: DistributorSeries): Row[] {
  const anyYear = years.some((y) => y.exclusions !== null);
  const rows: Row[] = anyYear ? years.map((y) => ({ key: String(y.year), label: String(y.year), exclusions: y.exclusions })) : [];
  if (recent?.current.exclusions) {
    rows.push({ key: 'recent', label: capitalize(recentPeriodLabel(recent)), exclusions: recent.current.exclusions });
  }
  return rows;
}

/** Motivo declarado em cada ano, em tabela; sem motivos nos anos, a nota que explica por quê. */
export function ExclusionTable({ series }: { series: DistributorSeries }) {
  const rows = rowsOf(series);
  const first = series.years[0];
  const last = series.years.at(-1);
  const withoutYears = first !== undefined && last !== undefined && series.years.every((y) => y.exclusions === null);
  return (
    <>
      {rows.length > 0 && (
        <ChartTable label="Motivo declarado em cada ano">
          <table>
            <thead>
              <tr>
                <th scope="col">Ano</th>
                {EXCLUSION_ORDER.map((k) => <th key={k} scope="col" className={NUM}>{EXCLUSION_LABELS[k]}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <th scope="row">{row.label}</th>
                  {EXCLUSION_ORDER.map((k) => <td key={k} className={NUM}>{formatShare(row.exclusions?.[k])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </ChartTable>
      )}
      {withoutYears && (
        <Note>{`Os motivos de ${first.year} a ${last.year} ficam de fora até os códigos serem confirmados no dicionário oficial da ANEEL.`}</Note>
      )}
    </>
  );
}
