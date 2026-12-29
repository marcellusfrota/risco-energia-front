import { plain, type Segment, strong } from '../../format/rich.ts';
import { capitalize } from '../../format/text.ts';
import type { OutageDuration } from '../../models/duration.ts';
import { periodLabel } from '../period.ts';

/** Acima disto, um dia só explica boa parte do resultado, e a página avisa. */
const WORST_DAY_LIMIT = 0.3;
const HALF_HOUR = 30;
/** Acima destas horas, o tempo que cobre 9 de cada 10 quedas vira "mais de 12 horas". */
export const LONGEST_COVER_HOURS = 12;

/**
 * De cada 10 vezes, em quantas a luz voltou em até 4 horas. Conta para baixo ("pelo menos 8" para 85%) e
 * para em 9: nunca promete que ela volta sempre.
 */
export function outOfTen({ bandShares }: OutageDuration): number {
  const within = (bandShares[0] ?? 0) + (bandShares[1] ?? 0);
  // A folga desfaz a sobra da soma em ponto flutuante (0,6 + 0,3 dá 0,8999…).
  return Math.min(9, Math.floor(within * 10 + 1e-6));
}

const atLeast = (count: number) => (count === 0 ? 'menos de 1' : `pelo menos ${count}`);

/** "De cada 10 vezes", e não "10 pessoas": quem ficou sem luz cinco vezes conta cinco vezes. */
export function mainPhrase(duration: OutageDuration): readonly Segment[] {
  return [
    plain('De cada 10 vezes que um consumidor ficou sem luz, em '),
    strong(atLeast(outOfTen(duration))),
    plain(' ela voltou em '),
    strong('até 4 horas'),
    plain('.'),
  ];
}

/** `stateIn` é "no Ceará". */
export function stateSentence(duration: OutageDuration, stateIn: string): string {
  return `${capitalize(stateIn)}, em ${atLeast(outOfTen(duration))} de cada 10 vezes a luz voltou em até 4 horas.`;
}

/** Minutos em horas, arredondados para cima, de meia em meia hora. */
export function coverHours(minutes: number): number {
  return Math.max(1, Math.ceil(minutes / HALF_HOUR)) / 2;
}

/** Horas contadas de meia em meia: "4 horas", "1 hora e meia", "meia hora". */
export function hoursLabel(hours: number): string {
  const whole = Math.floor(hours);
  if (whole === 0) return 'meia hora';
  return `${whole} ${whole === 1 ? 'hora' : 'horas'}${hours > whole ? ' e meia' : ''}`;
}

/** Tempo arredondado para cima, de meia em meia hora. */
export function coverLabel(minutes: number): string {
  return minutes > LONGEST_COVER_HOURS * 60 ? `mais de ${hoursLabel(LONGEST_COVER_HOURS)}` : hoursLabel(coverHours(minutes));
}

export function coverSentence(duration: OutageDuration): readonly Segment[] {
  return [
    plain('Tempo que cobre 9 de cada 10 quedas: '),
    strong(coverLabel(duration.coversNinetyPercentMinutes)),
    plain('.'),
  ];
}

export function worstDayNote({ worstDayShare }: OutageDuration): string | null {
  return worstDayShare > WORST_DAY_LIMIT ? 'Um único dia ruim pesou muito neste resultado.' : null;
}

export function periodNote(sheet: { readonly label: string; readonly excludedLabel: string | null }): string {
  return `De ${periodLabel(sheet)}. Só interrupções não programadas, de 3 minutos ou mais.`;
}
