import { describe, expect, it } from 'vitest';
import type { SearchCity } from './citySearch.ts';
import { suggestCities } from './citySuggestions.ts';

// Cidades SINTÉTICAS, já em ordem alfabética, como a busca recebe.
const NAMES = [
  'Bom Jesus dos Perdões',
  'Embu-Guaçu',
  'Paulínia',
  'Salto',
  "Santa Bárbara d'Oeste",
  'Santos',
  'São Carlos',
  'São Paulo',
];
const cities: SearchCity[] = NAMES.map((name, i) => ({ code: String(i), name, state: 'sp', abbreviation: 'SP', distributors: [] }));
const names = (typed: string) => suggestCities(cities, typed).map((c) => c.name);

describe('sugestões da busca', () => {
  it('sem acento nem maiúscula: "sao" acha as cidades com "São"', () => {
    expect(names('sao')).toEqual(['São Carlos', 'São Paulo']);
    expect(names('SÃO P')).toEqual(['São Paulo']);
  });

  it('primeiro as que começam com o texto, depois as que têm uma palavra começando com ele', () => {
    expect(names('paul')).toEqual(['Paulínia', 'São Paulo']);
    expect(names('guacu')).toEqual(['Embu-Guaçu']);
    expect(names('oeste')).toEqual(["Santa Bárbara d'Oeste"]);
    expect(names('perdoes')).toEqual(['Bom Jesus dos Perdões']);
  });

  it('todas as que combinam, na ordem da lista', () => {
    expect(names('s')).toEqual(['Salto', "Santa Bárbara d'Oeste", 'Santos', 'São Carlos', 'São Paulo']);
  });

  it('aceita o nome com a sigla, como aparece na lista; a sigla sozinha não acha todas', () => {
    expect(names('São Paulo (SP)')).toEqual(['São Paulo']);
    expect(names('sao paulo (sp)')).toEqual(['São Paulo']);
    expect(names('sp')).toEqual([]);
  });

  it('sem texto, sem sugestões; texto que não casa, lista vazia', () => {
    expect(names('')).toEqual([]);
    expect(names('   ')).toEqual([]);
    expect(names('recife')).toEqual([]);
  });
});
