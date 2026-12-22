import type { DurationProfile } from '../../models/distributorSeries.ts';
import { formatInteger, formatShare } from '../../format/numbers.ts';
import { plural } from '../../format/text.ts';

/** Quanto dura uma interrupção, ponderada pelos consumidores atingidos. */
export function durationSentences(duration: DurationProfile | null): string[] {
  if (duration === null) return ['Não há registros suficientes para medir a duração.'];
  const minutes = Math.round(duration.medianMinutes);
  return [
    `Para metade dos consumidores atingidos, a energia voltou em até ${formatInteger(minutes)} ${plural(minutes, 'minuto', 'minutos')}.`,
    `Para ${formatShare(duration.shareOver4h)} deles, a interrupção passou de 4 horas; para ${formatShare(duration.shareOver24h)}, de 24 horas.`,
  ];
}

/** Parte das horas que veio de desligamentos programados; nula sem o dado. */
export function plannedSentence(share: number | null): string | null {
  if (share === null) return null;
  return `${formatShare(share)} das horas sem energia vieram de desligamentos programados, com aviso prévio.`;
}
