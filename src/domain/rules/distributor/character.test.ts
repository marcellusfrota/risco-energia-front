import { describe, expect, it } from 'vitest';
import { durationSentences, plannedSentence } from './character.ts';

describe('como são as interrupções', () => {
  it('duração em frases', () => {
    expect(durationSentences({ medianMinutes: 49, shareOver4h: 0.125, shareOver24h: 0.0027 })).toEqual([
      'Para metade dos consumidores atingidos, a energia voltou em até 49 minutos.',
      'Para 13% deles, a interrupção passou de 4 horas; para 0,3%, de 24 horas.',
    ]);
  });

  it('sem duração', () => {
    expect(durationSentences(null)).toEqual(['Não há registros suficientes para medir a duração.']);
  });

  it('programadas', () => {
    expect(plannedSentence(0.0641)).toBe('6% das horas sem energia vieram de desligamentos programados, com aviso prévio.');
    expect(plannedSentence(null)).toBeNull();
  });
});
