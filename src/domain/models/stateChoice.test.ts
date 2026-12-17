import { describe, expect, it } from 'vitest';
import { chosenState, stateChoices } from './stateChoice.ts';

const CE = { code: 'ce', name: 'Ceará' };
const SP = { code: 'sp', name: 'São Paulo' };

describe('estados do seletor', () => {
  it('Ceará, São Paulo e Rio de Janeiro, nessa ordem; disponível quem tem dados', () => {
    expect(stateChoices([CE, SP])).toEqual([
      { code: 'ce', name: 'Ceará', available: true },
      { code: 'sp', name: 'São Paulo', available: true },
      { code: 'rj', name: 'Rio de Janeiro', available: false },
    ]);
  });

  it('estado com dados fora da lista entra no fim', () => {
    expect(stateChoices([{ code: 'pe', name: 'Pernambuco' }]).map((c) => [c.code, c.available])).toEqual([
      ['ce', false],
      ['sp', false],
      ['rj', false],
      ['pe', true],
    ]);
  });

  it('marcado: o escolhido, se tiver dados; senão o primeiro com dados', () => {
    expect(chosenState(stateChoices([CE, SP]), null).code).toBe('ce');
    expect(chosenState(stateChoices([CE, SP]), 'sp').code).toBe('sp');
    expect(chosenState(stateChoices([SP]), 'rj').code).toBe('sp');
    expect(chosenState(stateChoices([]), null).code).toBe('ce');
  });
});
