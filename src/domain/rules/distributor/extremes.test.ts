import { describe, expect, it } from 'vitest';
import { piratiningaPage } from '../../../test/fixtures-distributors.ts';
import { EXCLUSION_LABELS, EXCLUSION_ORDER, hourRangeLabel, hourSentences, peakHour, worstDaysSentence } from './extremes.ts';

const { worstDays, startHourShares } = piratiningaPage.character;

describe('dias extremos e hora do dia', () => {
  it('faixa de uma hora, com meia-noite e 1h no singular', () => {
    expect(hourRangeLabel(17)).toBe('das 17h às 18h');
    expect(hourRangeLabel(0)).toBe('da meia-noite à 1h');
    expect(hourRangeLabel(1)).toBe('da 1h às 2h');
    expect(hourRangeLabel(23)).toBe('das 23h à meia-noite');
  });

  it('o pico é o primeiro máximo; sem parcelas, nulo', () => {
    expect(peakHour([0.1, 0.3, 0.3])).toBe(1);
    expect(peakHour(null)).toBeNull();
    expect(peakHour([])).toBeNull();
  });

  it('a parte das horas nos piores dias', () => {
    expect(worstDaysSentence(worstDays, 'janeiro a outubro de 2026')).toBe('De janeiro a outubro de 2026, 23% das horas sem energia caíram em só 10 dias.');
    expect(worstDaysSentence({ share: 0.05, days: [{ day: '2026-01-10', share: 0.05 }] }, 'janeiro a outubro de 2026')).toBe('De janeiro a outubro de 2026, 5% das horas sem energia caíram em um só dia.');
    expect(worstDaysSentence(null, 'x')).toBe('Não há registros suficientes para achar os piores dias.');
  });

  it('a hora do dia em frases', () => {
    expect(hourSentences(null)).toEqual(['Não há registros suficientes para ver a hora do dia.']);
    expect(hourSentences(startHourShares)).toEqual([
      'O horário em que mais interrupções começam é das 17h às 18h.',
      'A conta pesa cada interrupção pelos consumidores atingidos.',
    ]);
  });

  it('os cinco motivos, na ordem e com nome', () => {
    expect(EXCLUSION_ORDER).toEqual(['notExcluded', 'criticalDay', 'emergency', 'externalOrigin', 'other']);
    expect(EXCLUSION_ORDER.map((k) => EXCLUSION_LABELS[k])).toEqual(['Sem expurgo', 'Dia crítico', 'Situação de emergência', 'Origem externa', 'Outros motivos']);
  });
});
