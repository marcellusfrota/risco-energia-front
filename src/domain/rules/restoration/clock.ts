import { plural } from '../../format/text.ts';

/** O dia em que a luz caiu. `before`: antes de ontem ou mais cedo. */
export type OutageDay = 'today' | 'yesterday' | 'before';

const MINUTE_MS = 60_000;
const HALF_HOUR = 30;
/** O relógio de casa pode estar adiantado: até tantos minutos à frente do aparelho, a luz acabou de cair. */
const CLOCK_SLACK_MINUTES = 10;

interface TimeOfDay {
  readonly hours: number;
  readonly minutes: number;
}

/** "23:00", como o campo de hora do navegador entrega; nulo se não for um horário. */
function parseTime(time: string): TimeOfDay | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)/.exec(time);
  return match === null ? null : { hours: Number(match[1]), minutes: Number(match[2]) };
}

/** O começo da queda no fuso do aparelho; nulo sem um horário válido. */
export function startedAt(day: Exclude<OutageDay, 'before'>, time: string, now: Date): Date | null {
  const parsed = parseTime(time);
  if (parsed === null) return null;
  const date = now.getDate() - (day === 'yesterday' ? 1 : 0);
  return new Date(now.getFullYear(), now.getMonth(), date, parsed.hours, parsed.minutes);
}

/** O horário ainda não chegou, e não é só diferença de relógio. */
export function isAhead(start: Date, now: Date): boolean {
  return minutesBetween(now, start) > CLOCK_SLACK_MINUTES;
}

/** 23h informadas à 1h da manhã são de ontem: o horário de hoje ainda não chegou. */
export function guessDay(time: string, now: Date): Exclude<OutageDay, 'before'> {
  const today = startedAt('today', time, now);
  return today !== null && isAhead(today, now) ? 'yesterday' : 'today';
}

export function minutesBetween(start: Date, end: Date): number {
  return Math.floor((end.getTime() - start.getTime()) / MINUTE_MS);
}

/** Daqui a tantos minutos, na meia hora mais próxima do relógio. */
export function halfHourAhead(now: Date, ahead: number): Date {
  const minutes = now.getHours() * 60 + now.getMinutes() + ahead;
  const rounded = Math.round(minutes / HALF_HOUR) * HALF_HOUR;
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, rounded);
}

/** O horário com o artigo dele: "as 3h30", "a 1h", "a meia-noite", "o meio-dia". */
export function hourWithArticle(date: Date): string {
  const [hours, minutes] = [date.getHours(), date.getMinutes()];
  if (minutes === 0 && hours === 0) return 'a meia-noite';
  if (minutes === 0 && hours === 12) return 'o meio-dia';
  const clock = `${hours}h${minutes === 0 ? '' : String(minutes).padStart(2, '0')}`;
  return `${hours < 2 ? 'a' : 'as'} ${clock}`;
}

/** "2 horas e 17 minutos", "45 minutos". */
export function elapsedLabel(minutes: number): string {
  if (minutes < 1) return 'menos de 1 minuto';
  const [hours, rest] = [Math.floor(minutes / 60), minutes % 60];
  const parts = [
    ...(hours > 0 ? [`${hours} ${plural(hours, 'hora', 'horas')}`] : []),
    ...(rest > 0 ? [`${rest} ${plural(rest, 'minuto', 'minutos')}`] : []),
  ];
  return parts.join(' e ');
}
