import { describe, expect, it } from 'vitest';
import { chosenState, statesByName } from './stateChoice.ts';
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
    expect(statesByName([SP, ES, CE, DF]).map((s) => s.name)).toEqual([
      'Ceará', 'Distrito Federal', 'Espírito Santo', 'São Paulo',
    ]);
    expect(statesByName([SP, CE])).toEqual([CE, SP]);
  });

  it('marcado: o escolhido; sem escolha, o Ceará, mesmo que não seja o primeiro da lista', () => {
    const acre = summary('ac', 'Acre');
    expect(chosenState(statesByName([CE, SP]), 'sp')).toEqual(SP);
    expect(chosenState(statesByName([acre, CE, SP]), null)).toEqual(CE);
    expect(chosenState(statesByName([CE, SP]), 'rj')).toEqual(CE);
  });

  it('sem o Ceará, o primeiro da lista; sem estados, nenhum', () => {
    expect(chosenState(statesByName([SP, ES]), null)).toEqual(ES);
    expect(chosenState(statesByName([]), null)).toBeNull();
  });
});
