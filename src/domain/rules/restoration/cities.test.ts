import { describe, expect, it } from 'vitest';
import { ceCities } from '../../../test/fixtures.ts';
import { knownCity, servedCities } from './cities.ts';

const ce = { code: 'ce', name: 'Ceará', abbreviation: 'CE' };

describe('cidades de uma distribuidora', () => {
  const served = servedCities(ce, ceCities, 'enel_ce');

  it('com e sem ficha, em ordem alfabética, e só as dela', () => {
    expect(served.map((city) => city.name)).toEqual([...served.map((city) => city.name)].sort((a, b) => a.localeCompare(b, 'pt-BR')));
    expect(served.map((city) => city.code)).toEqual(expect.arrayContaining(['2304400', ceCities.withoutSheet[0]?.code]));
    expect(servedCities(ce, ceCities, 'enel_sp')).toEqual([]);
  });

  it('a primeira lembrada que ela atende', () => {
    expect(knownCity(served, ['3550308', '2304400'])?.name).toBe('Fortaleza');
    expect(knownCity(served, [null, '3550308'])).toBeNull();
    expect(knownCity(served, [])).toBeNull();
  });
});
