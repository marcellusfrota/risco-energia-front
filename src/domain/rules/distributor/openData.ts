import type { DataQuality, MunicipalityAccuracy, YearQuality } from '../../models/distributorData.ts';
import { formatDate, monthYearLabel } from '../../format/dates.ts';
import { capitalize, formatList, plural } from '../../format/text.ts';

/** Quantos de cada 100 (inteiro); com total 0, zero. */
export function per100(part: number, total: number): number {
  return total === 0 ? 0 : Math.round((part / total) * 100);
}

/**
 * De cada 100, escrito para a tabela: o arredondamento não pode esconder registros. Parte positiva que
 * daria 0 vira "menos de 1"; parte menor que o total que daria 100 vira "mais de 99"; sem dado, "—".
 */
export function formatPer100(part: number | null, total: number): string {
  if (part === null) return '—';
  const value = per100(part, total);
  if (value === 0 && part > 0 && total > 0) return 'menos de 1';
  if (value === 100 && part < total) return 'mais de 99';
  return String(value);
}

function delaySentence({ snapshot, dataUntil, delayDays }: DataQuality): string | null {
  if (snapshot === null) return null;
  const delay = delayDays === null ? '' : `: ${delayDays} ${plural(delayDays, 'dia', 'dias')} de atraso`;
  return `O arquivo da ANEEL baixado em ${formatDate(snapshot)} trazia dados até ${formatDate(dataUntil)}${delay}.`;
}

function missingSentence(months: readonly string[], firstYear: number): string {
  if (months.length === 0) return `Nenhum mês ficou sem dado desde ${firstYear}.`;
  const list = capitalize(formatList(months.map(monthYearLabel)));
  return months.length === 1
    ? `${list} ficou sem dado: a distribuidora quase não publicou registros nesse mês, e nada é estimado no lugar.`
    : `${list} ficaram sem dado: a distribuidora quase não publicou registros nesses meses, e nada é estimado no lugar.`;
}

/** Até quando vão os dados, o atraso no retrato mais recente e os meses sem dado. */
export function freshnessSentences(quality: DataQuality, firstYear: number): string[] {
  const delay = delaySentence(quality);
  return [
    `Os dados vão até ${formatDate(quality.dataUntil)}.`,
    ...(delay === null ? [] : [delay]),
    missingSentence(quality.missingMonths, firstYear),
  ];
}

/** As interrupções curtas ficam de fora dos números desta distribuidora (a regra do estado dela). */
export function hasShortCut(quality: DataQuality): boolean {
  return quality.byYear.some((y) => y.shortSegments !== null);
}

/** "1 era quase repetido", "14 eram quase repetidos": só o 1 escrito pede o singular ("menos de 1 eram"). */
function counted(part: number, total: number, one: string, many: string): string {
  const written = formatPer100(part, total);
  return `${written} ${written === '1' ? one : many}`;
}

/** O que sobrou dos registros lidos num ano, de cada 100, escrito como na tabela (`formatPer100`). */
export function qualitySentence(year: YearQuality): string {
  const out = formatList([
    counted(year.nearDuplicates, year.read, 'era quase repetido', 'eram quase repetidos'),
    ...(year.shortSegments === null ? [] : [counted(year.shortSegments, year.read, 'durava menos de 3 minutos', 'duravam menos de 3 minutos')]),
    counted(year.withoutSingleCircuit, year.read, 'não chegava a um único circuito', 'não chegavam a um único circuito'),
  ]);
  return `Em ${year.year}, de cada 100 registros lidos, ${out}; ficaram ${formatPer100(year.kept, year.read)}.`;
}

/** Quantos registros trazem o município certo; nula sem a conferência. */
export function accuracySentence(accuracy: MunicipalityAccuracy | null): string | null {
  if (accuracy === null || accuracy.total === 0) return null;
  return `Em ${accuracy.year}, o município informado no registro bate com o do circuito em ${formatPer100(accuracy.hits, accuracy.total)} de cada 100 registros.`;
}
