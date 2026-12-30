import { describe, expect, it } from 'vitest';
import { readSince } from './since.ts';
import { FUTURE_TIME, NO_TIME } from './texts.ts';

const at = (hour: number, minute = 0, day = 30) => new Date(2026, 11, day, hour, minute);

describe('desde quando, como a pessoa informou', () => {
  it('sem o dia escolhido, o horário decide', () => {
    expect(readSince({ time: '23:00', day: null }, at(1))).toEqual({ kind: 'at', start: at(23, 0, 29) });
    expect(readSince({ time: '00:30', day: null }, at(1))).toEqual({ kind: 'at', start: at(0, 30) });
  });

  it('o dia escolhido vale mais do que o palpite', () => {
    expect(readSince({ time: '08:00', day: 'yesterday' }, at(14))).toEqual({ kind: 'at', start: at(8, 0, 29) });
  });

  it('horário de hoje que ainda não chegou é erro, e não tempo negativo', () => {
    expect(readSince({ time: '23:00', day: 'today' }, at(1))).toEqual({ kind: 'error', message: FUTURE_TIME });
  });

  it('uns minutos à frente do aparelho: acabou de cair', () => {
    expect(readSince({ time: '14:05', day: null }, at(14))).toEqual({ kind: 'at', start: at(14) });
    expect(readSince({ time: '14:10', day: 'today' }, at(14))).toEqual({ kind: 'at', start: at(14) });
    expect(readSince({ time: '14:11', day: 'today' }, at(14))).toEqual({ kind: 'error', message: FUTURE_TIME });
  });

  it('sem horário, pede; antes de ontem, ele não faz falta', () => {
    expect(readSince({ time: '', day: null }, at(1))).toEqual({ kind: 'error', message: NO_TIME });
    expect(readSince({ time: '', day: 'before' }, at(1))).toEqual({ kind: 'before' });
  });
});
