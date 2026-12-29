import { describe, expect, it } from 'vitest';
import { readStep, STEPS, stepAfter, stepBefore } from './steps.ts';

describe('passos da calculadora', () => {
  it('são cinco, na ordem da conta', () => {
    expect(STEPS.map(({ name }) => name)).toEqual(['Cidade', 'Aparelhos', 'Sistema', 'Equipamentos', 'Resultado']);
    expect(STEPS.map(({ title }) => title)).toEqual([
      'Escolha a sua cidade', 'Adicione os seus aparelhos', 'Escolha o tipo de sistema', 'Confira os equipamentos', 'Resultado',
    ]);
  });

  it('cada um diz para que serve, menos o resultado', () => {
    expect(STEPS.map(({ lead }) => lead !== null)).toEqual([true, true, true, true, false]);
  });

  it('o de antes e o de depois; nas pontas, nenhum', () => {
    expect([stepBefore('cidade'), stepAfter('cidade')]).toEqual([null, 'aparelhos']);
    expect([stepBefore('equipamentos'), stepAfter('equipamentos')]).toEqual(['sistema', 'resultado']);
    expect(stepAfter('resultado')).toBeNull();
  });

  it('lê o passo guardado no histórico; o que não serve é o primeiro', () => {
    expect(readStep({ passo: 'equipamentos' })).toBe('equipamentos');
    for (const state of [null, undefined, 'x', 3, {}, { passo: 'outro' }, { passo: 2 }]) expect(readStep(state)).toBe('cidade');
  });
});
