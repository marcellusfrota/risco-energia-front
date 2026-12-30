import { describe, expect, it } from 'vitest';
import type { RestorationCurve } from '../../models/restoration.ts';
import { chanceBack, roundedPercent } from './chance.ts';

const curve: RestorationCurve = { stepMinutes: 15, stillOut: [1, 0.8, 0.4, 0.1, 0] };

describe('chance de a luz voltar', () => {
  it('conta só as quedas que já passaram do tempo da pessoa', () => {
    expect(chanceBack(curve, 0, 30)).toBeCloseTo(0.6);
    expect(chanceBack(curve, 15, 30)).toBeCloseTo(0.5);
    expect(chanceBack(curve, 30, 45)).toBeCloseTo(0.75);
  });

  it('entre dois pontos, linha reta', () => {
    expect(chanceBack(curve, 0, 20)).toBeCloseTo(1 - (0.8 - 0.4 / 3));
    expect(chanceBack(curve, 5, 30)).toBeCloseTo(1 - 0.4 / (1 - 0.2 / 3));
  });

  it('depois do fim da curva, vale o último ponto; sem nenhuma queda tão longa, a chance é toda', () => {
    expect(chanceBack(curve, 45, 500)).toBe(1);
    expect(chanceBack(curve, 60, 75)).toBe(1);
  });

  it.each([[0.526, 55], [0.524, 50], [0.975, 95], [1, 95], [0.02, 5], [0, 5], [0.6, 60]])(
    '%d vira %d%%: de 5 em 5, sem certeza nem desesperança', (chance, percent) => {
      expect(roundedPercent(chance)).toBe(percent);
    },
  );
});
