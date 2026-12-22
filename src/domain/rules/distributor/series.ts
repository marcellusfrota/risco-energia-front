import type { RecentComparison } from '../../models/distributorSeries.ts';
import { monthName } from '../../format/months.ts';
import { formatNumber } from '../../format/numbers.ts';
import { formatList, plural } from '../../format/text.ts';

/** O denominador é a rede de 2025 em todos os anos (a BDGD de outros anos não entra). */
export const SERIES_CAVEAT =
  'A conta divide pelos consumidores da rede de 2025 em todos os anos; nos anos mais antigos, o número é aproximado.';

export const WORST_DAYS_COLUMN_NOTE =
  'A coluna "nos 10 piores dias" mostra que parte das horas do ano caiu nos 10 dias com mais horas sem energia.';

/** "janeiro a outubro de 2026, sem setembro". */
export function recentPeriodLabel(recent: RecentComparison): string {
  const base = `${recent.label} de ${recent.year}`;
  if (recent.monthsOut.length === 0) return base;
  return `${base}, sem ${formatList(recent.monthsOut.map(monthName))}`;
}

const hoursText = (hours: number) => `${formatNumber(hours)} ${plural(hours, 'hora', 'horas')}`;

const interruptionsText = (n: number | null) =>
  n === null ? '' : `, em ${formatNumber(n)} ${plural(n, 'interrupção', 'interrupções')}`;

/** O ano corrente ao lado dos mesmos meses do ano anterior, em frases. */
export function recentSentences(recent: RecentComparison | null): string[] {
  if (recent === null) return ['Ainda não há meses deste ano publicados.'];
  const period = recentPeriodLabel(recent);
  const { current, previous } = recent;
  if (current.hours === null) return [`Ainda não há registros suficientes de ${period}.`];
  const sentences = [
    `De ${period}, cada consumidor ficou em média ${hoursText(current.hours)} sem energia${interruptionsText(current.interruptions)}.`,
  ];
  if (previous.hours !== null) {
    sentences.push(`Nos mesmos meses de ${recent.previousYear}, foram ${hoursText(previous.hours)}${interruptionsText(previous.interruptions)}.`);
  }
  return sentences;
}
