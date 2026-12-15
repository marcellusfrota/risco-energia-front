import { describe, expect, it } from 'vitest';
import { STATE_CODE } from './place.ts';
import { findStateChoice, STATE_CHOICES } from './stateChoice.ts';

describe('estados do seletor', () => {
  it('só o Ceará tem dados por enquanto', () => {
    expect(STATE_CHOICES.filter((c) => c.available).map((c) => c.code)).toEqual([STATE_CODE]);
  });

  it('acha o estado pelo código', () => {
    expect(findStateChoice('sp').name).toBe('São Paulo');
  });

  it('código desconhecido cai no Ceará', () => {
    expect(findStateChoice('xx').code).toBe(STATE_CODE);
  });
});
