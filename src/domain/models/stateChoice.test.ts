import { describe, expect, it } from 'vitest';
import { chosenState, stateChoices } from './stateChoice.ts';
import type { StateSummary } from './states.ts';

const summary = (code: string, name: string): StateSummary => ({
  code, name, abbreviation: code.toUpperCase(), municipalityCount: 1, dataUntil: '2026-10-31',
});
const CE = summary('ce', 'Ceará');
const DF = summary('df', 'Distrito Federal');
const ES = summary('es', 'Espírito Santo');
const SP = summary('sp', 'São Paulo');

describe('estados do seletor', () => {
  it('só os estados com dados, em ordem alfabética, em qualquer ordem que a API mande', () => {
    expect(stateChoices([SP, ES, CE, DF]).map((s) => s.name)).toEqual([
      'Ceará', 'Distrito Federal', 'Espírito Santo', 'São Paulo',
    ]);
    expect(stateChoices([SP, CE])).toEqual([CE, SP]);
  });

  it('marcado: o escolhido; sem escolha, o Ceará, mesmo que não seja o primeiro da lista', () => {
    const acre = summary('ac', 'Acre');
    expect(chosenState(stateChoices([CE, SP]), 'sp')).toEqual(SP);
    expect(chosenState(stateChoices([acre, CE, SP]), null)).toEqual(CE);
    expect(chosenState(stateChoices([CE, SP]), 'rj')).toEqual(CE);
  });

  it('sem o Ceará, o primeiro da lista; sem estados, nenhum', () => {
    expect(chosenState(stateChoices([SP, ES]), null)).toEqual(ES);
    expect(chosenState(stateChoices([]), null)).toBeNull();
  });
});
