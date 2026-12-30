import { formatList } from '../../format/text.ts';
import type { DayTable } from '../../models/hourProfile.ts';

/** O dia da semana, de 0 (segunda) a 6 (domingo). */
export type Day = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Quando o negócio abre: os dias, em ordem, e o mesmo horário em todos, em horas cheias. */
export interface Schedule {
  readonly days: readonly Day[];
  readonly opens: number;
  /** Menor que `opens`: fecha no dia seguinte. Igual: aberto 24 horas. */
  readonly closes: number;
}

export const MONDAY_TO_FRIDAY: readonly Day[] = [0, 1, 2, 3, 4];
export const MONDAY_TO_SATURDAY: readonly Day[] = [...MONDAY_TO_FRIDAY, 5];
export const EVERY_DAY: readonly Day[] = [...MONDAY_TO_SATURDAY, 6];

export const HOURS = 24;
const SATURDAY = 5;
const DAY_NAMES = ['na segunda', 'na terça', 'na quarta', 'na quinta', 'na sexta', 'no sábado', 'no domingo'] as const;

const hoursPerDay = ({ opens, closes }: Schedule) => (closes > opens ? closes - opens : closes - opens + HOURS);

const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);

/** As horas em que dá para fechar depois de abrir, em ordem. A própria hora de abrir fica de fora: é não fechar. */
export function closingHours(opens: number): { readonly sameDay: readonly number[]; readonly nextDay: readonly number[] } {
  return { sameDay: range(opens + 1, HOURS), nextDay: range(0, opens) };
}

export function weeklyHours(schedule: Schedule): number {
  return schedule.days.length * hoursPerDay(schedule);
}

/** Parcela da semana que cai no horário, pela tabela do estado. O que passa da meia-noite é do dia seguinte. */
export function shareOf(table: DayTable, schedule: Schedule): number {
  const length = hoursPerDay(schedule);
  let share = 0;
  for (const day of schedule.days) {
    for (let hour = schedule.opens; hour < schedule.opens + length; hour += 1) {
      const actual = (day + Math.floor(hour / HOURS)) % EVERY_DAY.length;
      const row = actual < SATURDAY ? table.weekday : actual === SATURDAY ? table.saturday : table.sunday;
      share += row[hour % HOURS] ?? 0;
    }
  }
  return share;
}

function daysLabel(days: readonly Day[]): string {
  const chosen = days.join('');
  if (chosen === EVERY_DAY.join('')) return 'todos os dias';
  if (chosen === MONDAY_TO_SATURDAY.join('')) return 'de segunda a sábado';
  if (chosen === MONDAY_TO_FRIDAY.join('')) return 'de segunda a sexta';
  return formatList(days.map((day) => DAY_NAMES[day]));
}

/** "das 8h", "da 1h", "da meia-noite", "do meio-dia"; com "à", "às 18h", "à 1h", "à meia-noite", "ao meio-dia". */
function clock(hour: number, { single, several, noon }: Readonly<Record<'single' | 'several' | 'noon', string>>): string {
  if (hour === 0) return `${single} meia-noite`;
  if (hour === 12) return `${noon} meio-dia`;
  return `${hour === 1 ? single : several} ${hour}h`;
}

const closingTime = (hour: number) => clock(hour, { single: 'à', several: 'às', noon: 'ao' });

/** O aviso de quem fecha depois da meia-noite; nulo para os outros. */
export function nextDayText({ opens, closes }: Pick<Schedule, 'opens' | 'closes'>): string | null {
  return closes > 0 && closes < opens ? `Fecha ${closingTime(closes)} do dia seguinte.` : null;
}

/** "de segunda a sábado, das 8h às 18h". */
export function scheduleLabel({ days, opens, closes }: Schedule): string {
  const hours =
    opens === closes
      ? '24 horas'
      : `${clock(opens, { single: 'da', several: 'das', noon: 'do' })} ${closingTime(closes)}`;
  return `${daysLabel(days)}, ${hours}`;
}
