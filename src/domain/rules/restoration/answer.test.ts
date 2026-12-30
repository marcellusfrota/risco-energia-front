import { describe, expect, it } from 'vitest';
import type { RestorationCurve } from '../../models/restoration.ts';
import { halvingCurve as halving } from '../../../test/fixtures-restoration.ts';
import { outageAnswer } from './answer.ts';

/** Fortaleza nos dados gerados em 2026-12-30, até 7 horas. */
const fortaleza: RestorationCurve = {
  stepMinutes: 15,
  stillOut: [
    1, 0.59206, 0.49033, 0.40303, 0.32251, 0.27642, 0.23981, 0.21691, 0.19331, 0.17335, 0.15462, 0.13897, 0.12643, 0.11699,
    0.10705, 0.0999, 0.09115, 0.08504, 0.0782, 0.07121, 0.06577, 0.05788, 0.05326, 0.04928, 0.04578, 0.04303, 0.03991, 0.03701,
    0.03437,
  ],
};
const at = (hour: number, minute = 0, day = 30) => new Date(2026, 11, day, hour, minute);

describe('resposta para quem está sem luz', () => {
  it('daqui a 2 e a 4 horas, com a conta no horário escrito', () => {
    expect(outageAnswer(halving, at(23, 0, 29), at(1))).toEqual({
      kind: 'chances', cards: [{ percent: 50, until: 'até as 3h' }, { percent: 75, until: 'até as 5h' }],
    });
    // À 1h15 o cartão diz 3h30: 2h15 à frente, e não 2 horas.
    expect(outageAnswer(halving, at(23, 0, 29), at(1, 15))).toEqual({
      kind: 'chances', cards: [{ percent: 55, until: 'até as 3h30' }, { percent: 75, until: 'até as 5h30' }],
    });
  });

  it('Fortaleza, há 2 horas sem luz: a conta do aceite', () => {
    expect(outageAnswer(fortaleza, at(23, 0, 29), at(1))).toEqual({
      kind: 'chances', cards: [{ percent: 55, until: 'até as 3h' }, { percent: 75, until: 'até as 5h' }],
    });
  });

  it('os horários atravessam a meia-noite', () => {
    const answer = outageAnswer(halving, at(23, 30, 29), at(0, 10));
    expect(answer.kind === 'chances' && answer.cards.map((c) => c.until)).toEqual(['até as 2h', 'até as 4h']);
    const evening = outageAnswer(halving, at(19), at(20));
    expect(evening.kind === 'chances' && evening.cards.map((c) => c.until)).toEqual(['até as 22h', 'até a meia-noite']);
  });

  it('8 horas exatas ainda têm chance; um minuto depois, não', () => {
    expect(outageAnswer(halving, at(4), at(12)).kind).toBe('chances');
    expect(outageAnswer(halving, at(4), at(12, 1))).toEqual({ kind: 'long' });
  });

  it('duas porcentagens iguais: só o primeiro cartão', () => {
    const flat: RestorationCurve = { stepMinutes: 15, stillOut: [1, ...Array.from({ length: 49 }, () => 0.5)] };
    expect(outageAnswer(flat, at(8), at(8))).toEqual({ kind: 'chances', cards: [{ percent: 50, until: 'até as 10h' }] });
  });
});
