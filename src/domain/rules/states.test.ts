import { describe, expect, it } from 'vitest';
import { fortaleza, state } from '../../test/fixtures.ts';
import { placeLabel, resolvePlace, stateOfMunicipality, statePhrases } from './states.ts';

describe('frases do estado', () => {
  it('Ceará sem "estado"; São Paulo e Rio de Janeiro com "estado", para não confundir com a capital', () => {
    expect(statePhrases({ code: 'ce', name: 'Ceará' })).toEqual({ label: 'Ceará', in: 'no Ceará', of: 'do Ceará', nameOf: 'do Ceará' });
    expect(statePhrases({ code: 'sp', name: 'São Paulo' })).toEqual({
      label: 'Estado de São Paulo',
      in: 'no estado de São Paulo',
      of: 'do estado de São Paulo',
      nameOf: 'de São Paulo',
    });
    expect(statePhrases({ code: 'rj', name: 'Rio de Janeiro' }).in).toBe('no estado do Rio de Janeiro');
    expect(statePhrases({ code: 'rj', name: 'Rio de Janeiro' }).nameOf).toBe('do Rio de Janeiro');
  });

  it('Espírito Santo e Distrito Federal levam o artigo, sem "estado"', () => {
    expect(statePhrases({ code: 'es', name: 'Espírito Santo' })).toEqual({
      label: 'Espírito Santo',
      in: 'no Espírito Santo',
      of: 'do Espírito Santo',
      nameOf: 'do Espírito Santo',
    });
    expect(statePhrases({ code: 'df', name: 'Distrito Federal' })).toEqual({
      label: 'Distrito Federal',
      in: 'no Distrito Federal',
      of: 'do Distrito Federal',
      nameOf: 'do Distrito Federal',
    });
  });

  it('estado fora da tabela usa "em" e "de" com o nome', () => {
    expect(statePhrases({ code: 'pe', name: 'Pernambuco' })).toEqual({
      label: 'Pernambuco', in: 'em Pernambuco', of: 'de Pernambuco', nameOf: 'de Pernambuco',
    });
  });

  it('rótulo do lugar: o do estado pela tabela; o do município é o nome', () => {
    expect(placeLabel(state)).toBe('Ceará');
    expect(placeLabel({ ...state, code: 'sp', name: 'São Paulo' })).toBe('Estado de São Paulo');
    expect(placeLabel(fortaleza)).toBe('Fortaleza');
  });
});

describe('estado de um endereço', () => {
  it('município pelo prefixo do IBGE, só com 7 dígitos', () => {
    expect(stateOfMunicipality('2304400')).toBe('ce');
    expect(stateOfMunicipality('3550308')).toBe('sp');
    expect(stateOfMunicipality('3304557')).toBe('rj');
    expect(stateOfMunicipality('3205309')).toBe('es');
    expect(stateOfMunicipality('5300108')).toBe('df');
    expect(stateOfMunicipality('9999999')).toBeNull();
    expect(stateOfMunicipality('35503')).toBeNull();
    expect(stateOfMunicipality('sp')).toBeNull();
  });

  it('resolve a sigla do estado e o município, só entre os estados com dados', () => {
    const available = ['ce', 'sp'];
    expect(resolvePlace('sp', available)).toEqual({ kind: 'state', state: 'sp' });
    expect(resolvePlace('3509502', available)).toEqual({ kind: 'municipality', state: 'sp' });
    expect(resolvePlace('rj', available)).toBeNull();
    expect(resolvePlace('3304557', available)).toBeNull();
    expect(resolvePlace('9999999', available)).toBeNull();
  });
});
