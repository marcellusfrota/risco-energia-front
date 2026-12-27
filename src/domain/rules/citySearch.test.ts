import { describe, expect, it } from 'vitest';
import { ceCities } from '../../test/fixtures.ts';
import { spCities } from '../../test/fixtures-sp.ts';
import { citiesIn, findCity, type SearchCity, searchCities, searchLabel } from './citySearch.ts';

const CE = { code: 'ce', abbreviation: 'CE', name: 'Ceará' };
const SP = { code: 'sp', abbreviation: 'SP', name: 'São Paulo' };
const cities = searchCities([
  { state: CE, cities: ceCities },
  { state: SP, cities: spCities },
]);

describe('busca da tela inicial', () => {
  it('junta as cidades dos estados, com e sem ficha, em ordem alfabética e com a sigla', () => {
    expect(cities.map(searchLabel)).toEqual([
      'Abaiara (CE)',
      'Aratuba (CE)',
      'Caçapava (SP)',
      'Campinas (SP)',
      'Fortaleza (CE)',
      'Holambra (SP)',
      'Itapajé (CE)',
      'São Paulo (SP)',
    ]);
  });

  it('a lista de sugestões traz só as cidades do estado marcado, em ordem alfabética', () => {
    expect(citiesIn(cities, 'sp').map((c) => c.name)).toEqual(['Caçapava', 'Campinas', 'Holambra', 'São Paulo']);
    expect(citiesIn(cities, 'ce').map((c) => c.name)).toEqual(['Abaiara', 'Aratuba', 'Fortaleza', 'Itapajé']);
    expect(citiesIn(cities, 'rj')).toEqual([]);
  });

  it('sem estado marcado, as sugestões são de todas as cidades', () => {
    expect(citiesIn(cities, null)).toEqual(cities);
    expect(findCity(cities, 'cacapava', null)?.code).toBe('3508504');
  });

  it('cada cidade leva as distribuidoras dela, com ou sem ficha', () => {
    const distributorsOf = (name: string) => findCity(cities, name, null)?.distributors;
    expect(distributorsOf('Fortaleza')).toEqual(['enel_ce']);
    expect(distributorsOf('Campinas')).toEqual(['cpfl_paulista']);
    expect(distributorsOf('Holambra')).toEqual([]);
  });

  it('acha pela opção inteira ou só pelo nome, sem acento nem maiúscula', () => {
    expect(findCity(cities, 'Caçapava (SP)', 'ce')?.code).toBe('3508504');
    expect(findCity(cities, 'cacapava', 'ce')?.code).toBe('3508504');
    expect(findCity(cities, '  ITAPAJE ', 'sp')?.code).toBe('2306306');
    expect(findCity(cities, 'Recife', 'ce')).toBeNull();
    expect(findCity(cities, '   ', 'ce')).toBeNull();
  });

  it('nome em dois estados: vale o estado marcado; a opção inteira vale sempre', () => {
    // Cidades SINTÉTICAS de mesmo nome em dois estados.
    const twins: SearchCity[] = [
      { code: '0000001', name: 'Bom Jesus', state: 'ce', abbreviation: 'CE', distributors: [] },
      { code: '0000002', name: 'Bom Jesus', state: 'sp', abbreviation: 'SP', distributors: [] },
    ];
    expect(findCity(twins, 'bom jesus', 'sp')?.code).toBe('0000002');
    expect(findCity(twins, 'bom jesus', 'ce')?.code).toBe('0000001');
    expect(findCity(twins, 'Bom Jesus (CE)', 'sp')?.code).toBe('0000001');
    expect(findCity(twins, 'bom jesus', 'rj')?.code).toBe('0000001');
  });
});
