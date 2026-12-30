import { describe, expect, it } from 'vitest';
import { elapsedLabel, guessDay, halfHourAhead, hourWithArticle, minutesBetween, startedAt } from './clock.ts';

const at = (hour: number, minute = 0, day = 30) => new Date(2026, 11, day, hour, minute);

describe('o dia em que a luz caiu', () => {
  it('horário que já passou é de hoje; o que ainda não chegou é de ontem', () => {
    expect(guessDay('23:00', at(1))).toBe('yesterday');
    expect(guessDay('00:30', at(1))).toBe('today');
    expect(guessDay('14:00', at(14))).toBe('today');
    expect(guessDay('14:11', at(14))).toBe('yesterday');
  });

  it('relógio de casa adiantado até 10 minutos ainda é hoje, e não quase um dia atrás', () => {
    expect(guessDay('14:01', at(14))).toBe('today');
    expect(guessDay('14:10', at(14))).toBe('today');
  });

  it('junta o dia e a hora, também na virada do mês e do ano', () => {
    expect(startedAt('yesterday', '23:00', at(1))).toEqual(at(23, 0, 29));
    expect(startedAt('today', '00:10', at(1))).toEqual(at(0, 10));
    expect(startedAt('yesterday', '23:30', new Date(2027, 0, 1, 0, 10))).toEqual(new Date(2026, 11, 31, 23, 30));
  });

  it.each(['', '7', 'ab:cd', '24:00', '12:60'])('%j não é um horário', (time) => {
    expect(startedAt('today', time, at(12))).toBeNull();
  });

  it('conta os minutos inteiros', () => {
    expect(minutesBetween(at(23, 0, 29), new Date(2026, 11, 30, 1, 0, 59))).toBe(120);
  });
});

describe('horário dos cartões', () => {
  it.each([
    [at(1), 120, at(3)],
    [at(1, 17), 120, at(3, 30)],
    [at(1, 14), 120, at(3)],
    [at(1, 15), 240, at(5, 30)],
    [at(22, 50), 120, at(1, 0, 31)],
  ])('%s mais %d minutos vai para a meia hora mais próxima', (now, ahead, target) => {
    expect(halfHourAhead(now, ahead)).toEqual(target);
  });
});

describe('por extenso', () => {
  it.each([
    [at(3), 'as 3h'], [at(3, 30), 'as 3h30'], [at(1), 'a 1h'], [at(1, 30), 'a 1h30'], [at(0), 'a meia-noite'],
    [at(0, 30), 'a 0h30'], [at(12), 'o meio-dia'], [at(12, 30), 'as 12h30'], [at(23, 5), 'as 23h05'],
  ])('%s é "%s"', (date, label) => {
    expect(hourWithArticle(date)).toBe(label);
  });

  it.each([
    [0, 'menos de 1 minuto'], [1, '1 minuto'], [45, '45 minutos'], [60, '1 hora'], [61, '1 hora e 1 minuto'],
    [120, '2 horas'], [137, '2 horas e 17 minutos'],
  ])('%d minutos é "%s"', (minutes, label) => {
    expect(elapsedLabel(minutes)).toBe(label);
  });
});
