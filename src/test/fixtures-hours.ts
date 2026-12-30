import type { DayTable, HourProfile } from '../domain/models/hourProfile.ts';

/** Tabela SINTÉTICA em que `share` da semana cai de segunda a sábado, das 8h às 18h, por igual. */
export function concentrated(share: number): DayTable {
  const [inside, outside] = [share / 60, (1 - share) / 108];
  const row = Array.from({ length: 24 }, (_, hour) => (hour >= 8 && hour < 18 ? inside : outside));
  return { weekday: row, saturday: row, sunday: Array<number>(24).fill(outside) };
}

/** Parecido com o do Ceará: 40,9% das horas e 45,3% das quedas no horário comercial. */
export const daytimeProfile: HourProfile = { hours: concentrated(0.409), outages: concentrated(0.453) };
