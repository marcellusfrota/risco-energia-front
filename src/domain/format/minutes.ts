import { plural } from './text.ts';

/** "3h17", "2 horas", "45 minutos". */
export function timeLabel(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} ${plural(rest, 'minuto', 'minutos')}`;
  return rest === 0 ? `${hours} ${plural(hours, 'hora', 'horas')}` : `${hours}h${String(rest).padStart(2, '0')}`;
}
