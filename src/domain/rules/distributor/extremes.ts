/** Textos da tela dos dias extremos (o expurgo e os piores dias) e da hora do dia. */
import type { ExclusionShares, WorstDays } from '../../models/distributorSeries.ts';
import { formatPercent } from '../../format/numbers.ts';

export const EXCLUSION_EXPLAINED =
  'A distribuidora pode pedir que algumas interrupções fiquem fora dos indicadores oficiais (o expurgo): ' +
  'em dias críticos, em situação de emergência ou quando a causa vem de fora da rede dela.';

export const EXCLUSION_CAVEAT =
  'Quem declara o motivo é a própria distribuidora; os dados abertos não trazem uma conferência independente.';

export const EXCLUSION_ORDER: readonly (keyof ExclusionShares)[] = ['notExcluded', 'criticalDay', 'emergency', 'externalOrigin', 'other'];

export const EXCLUSION_LABELS: Readonly<Record<keyof ExclusionShares, string>> = {
  notExcluded: 'Sem expurgo',
  criticalDay: 'Dia crítico',
  emergency: 'Situação de emergência',
  externalOrigin: 'Origem externa',
  other: 'Outros motivos',
};

/** "De <período>, 23% das horas sem energia caíram em só 10 dias." */
export function worstDaysSentence(worst: WorstDays | null, periodLabel: string): string {
  if (worst === null) return 'Não há registros suficientes para achar os piores dias.';
  const n = worst.days.length;
  const days = n === 1 ? 'em um só dia' : `em só ${n} dias`;
  return `De ${periodLabel}, ${formatPercent(worst.share)} das horas sem energia caíram ${days}.`;
}

/** Hora (0 a 23) com a maior parcela; a primeira, se houver empate. Nula sem parcelas. */
export function peakHour(shares: readonly number[] | null): number | null {
  if (shares === null || shares.length === 0) return null;
  return shares.indexOf(Math.max(...shares));
}

const hourStart = (h: number) => (h === 0 ? 'da meia-noite' : h === 1 ? 'da 1h' : `das ${h}h`);
const hourEnd = (h: number) => (h === 24 ? 'à meia-noite' : h === 1 ? 'à 1h' : `às ${h}h`);

/** "das 17h às 18h", "da meia-noite à 1h", "das 23h à meia-noite". */
export function hourRangeLabel(hour: number): string {
  return `${hourStart(hour)} ${hourEnd(hour + 1)}`;
}

export function hourSentences(shares: readonly number[] | null): string[] {
  const peak = peakHour(shares);
  if (peak === null) return ['Não há registros suficientes para ver a hora do dia.'];
  return [
    `O horário em que mais interrupções começam é ${hourRangeLabel(peak)}.`,
    'A conta pesa cada interrupção pelos consumidores atingidos.',
  ];
}
