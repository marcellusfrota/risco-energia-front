import { describe, expect, it } from 'vitest';
import { ceCities } from '../../test/fixtures.ts';
import { brasilia, dfCities } from '../../test/fixtures-df.ts';
import { spCities } from '../../test/fixtures-sp.ts';
import { isSoleCityState, soleCity, soleCityNote } from './soleCity.ts';

const [only] = dfCities.withSheet;
const [without] = spCities.withoutSheet;

describe('estado com uma cidade só', () => {
  it('a única cidade do estado, com ficha', () => {
    expect(soleCity(dfCities)?.code).toBe(brasilia.code);
  });

  it('nula com mais cidades, com ou sem ficha, e sem nenhuma', () => {
    expect(soleCity(ceCities)).toBeNull();
    expect(soleCity({ withSheet: only ? [only] : [], withoutSheet: without ? [without] : [] })).toBeNull();
    expect(soleCity({ withSheet: [], withoutSheet: without ? [without] : [] })).toBeNull();
    expect(soleCity({ withSheet: [], withoutSheet: [] })).toBeNull();
  });

  it('o Distrito Federal explica as regiões; os outros estados não têm a frase', () => {
    expect(soleCityNote('df')).toBe(
      'Os dados tratam o Distrito Federal como uma cidade só. Taguatinga, Ceilândia e as outras regiões entram no mesmo número.',
    );
    expect(soleCityNote('ce')).toBeNull();
    expect(['ce', 'df', 'es', 'sp'].filter(isSoleCityState)).toEqual(['df']);
    expect(soleCityNote('sp')).toBeNull();
  });
});
