import { describe, expect, it } from 'vitest';
import type { DayTable } from '../../models/hourProfile.ts';
import { closingHours, EVERY_DAY, nextDayText, MONDAY_TO_SATURDAY, type Schedule, scheduleLabel, shareOf, weeklyHours } from './schedule.ts';

/** Cada hora com um número próprio, para achar troca de dia ou de hora. */
const table: DayTable = {
  weekday: Array.from({ length: 24 }, (_, hour) => 100 + hour),
  saturday: Array.from({ length: 24 }, (_, hour) => 1000 + hour),
  sunday: Array.from({ length: 24 }, (_, hour) => 10_000 + hour),
};
const flat: DayTable = {
  weekday: Array<number>(24).fill(1 / 168), saturday: Array<number>(24).fill(1 / 168), sunday: Array<number>(24).fill(1 / 168),
};
const open = (days: Schedule['days'], opens: number, closes: number): Schedule => ({ days, opens, closes });

describe('horas da semana', () => {
  it('multiplica os dias pelas horas de cada um', () => {
    expect(weeklyHours(open(MONDAY_TO_SATURDAY, 8, 18))).toBe(60);
    expect(weeklyHours(open([4], 18, 2))).toBe(8);
  });

  it('abrir e fechar na mesma hora são 24 horas', () => {
    expect(weeklyHours(open(EVERY_DAY, 0, 0))).toBe(168);
    expect(weeklyHours(open([0], 8, 8))).toBe(24);
  });
});

describe('parcela do horário', () => {
  it('soma o dia útil, o sábado e o domingo cada um na sua tabela', () => {
    expect(shareOf(table, open([0, 5, 6], 8, 9))).toBe(108 + 1008 + 10_008);
  });

  it('depois da meia-noite, conta as horas do dia seguinte', () => {
    expect(shareOf(table, open([4], 23, 1))).toBe(123 + 1000);
    expect(shareOf(table, open([5], 23, 1))).toBe(1023 + 10_000);
  });

  it('o domingo que passa da meia-noite cai na segunda', () => {
    expect(shareOf(table, open([6], 23, 1))).toBe(10_023 + 100);
  });

  it('fechar à meia-noite não entra no dia seguinte', () => {
    expect(shareOf(table, open([5], 22, 0))).toBe(1022 + 1023);
  });

  it('a semana inteira dá 1', () => {
    expect(shareOf(flat, open(EVERY_DAY, 0, 0))).toBeCloseTo(1, 10);
    expect(shareOf(flat, open(EVERY_DAY, 9, 9))).toBeCloseTo(1, 10);
  });
});

describe('o horário por escrito', () => {
  it.each([
    [open(MONDAY_TO_SATURDAY, 8, 18), 'de segunda a sábado, das 8h às 18h'],
    [open([0, 1, 2, 3, 4], 0, 6), 'de segunda a sexta, da meia-noite às 6h'],
    [open(EVERY_DAY, 18, 0), 'todos os dias, das 18h à meia-noite'],
    [open(EVERY_DAY, 0, 0), 'todos os dias, 24 horas'],
    [open([2], 12, 1), 'na quarta, do meio-dia à 1h'],
    [open([5, 6], 1, 12), 'no sábado e no domingo, da 1h ao meio-dia'],
    [open([0, 2, 4], 9, 17), 'na segunda, na quarta e na sexta, das 9h às 17h'],
  ])('%o', (schedule, label) => {
    expect(scheduleLabel(schedule)).toBe(label);
  });
});

describe('as horas de fechar', () => {
  it('avisa quando fecha no dia seguinte; à meia-noite não precisa', () => {
    expect(nextDayText({ opens: 18, closes: 2 })).toBe('Fecha às 2h do dia seguinte.');
    expect(nextDayText({ opens: 18, closes: 1 })).toBe('Fecha à 1h do dia seguinte.');
    expect(nextDayText({ opens: 18, closes: 0 })).toBeNull();
    expect(nextDayText({ opens: 8, closes: 18 })).toBeNull();
  });

  it('as do mesmo dia e, depois da meia-noite, as do dia seguinte', () => {
    expect(closingHours(20)).toEqual({ sameDay: [21, 22, 23], nextDay: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19] });
    expect(closingHours(0).nextDay).toEqual([]);
    expect(closingHours(23).sameDay).toEqual([]);
  });
});
