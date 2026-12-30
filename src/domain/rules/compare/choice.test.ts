import { describe, expect, it } from 'vitest';
import type { SearchCity } from '../citySearch.ts';
import { choiceOf, readChoice } from './choice.ts';

const city = (code: string, name: string, abbreviation: string): SearchCity => ({
  code, name, abbreviation, state: abbreviation.toLowerCase(), distributors: [],
});
const sobral = city('2312908', 'Sobral', 'CE');
const fortaleza = city('2304400', 'Fortaleza', 'CE');
const cities = [fortaleza, sobral];

describe('as duas cidades escolhidas', () => {
  it('aceita o nome com ou sem a sigla, sem acento', () => {
    expect(readChoice(cities, 'sobral', 'FORTALEZA (CE)')).toEqual({ kind: 'pair', first: sobral, second: fortaleza });
  });

  it.each([
    ['', '', 'first', 'Digite o nome da cidade.'],
    ['Sobral', ' ', 'second', 'Digite o nome da cidade.'],
    ['Sobrol', 'Fortaleza', 'first', 'Não achamos essa cidade nesta base. Escolha um nome da lista.'],
    ['Sobral', 'Recife', 'second', 'Não achamos essa cidade nesta base. Escolha um nome da lista.'],
    ['Sobral', 'Sobral (CE)', 'second', 'Escolha duas cidades diferentes.'],
  ])('"%s" e "%s": o aviso é do campo %s', (first, second, field, message) => {
    expect(readChoice(cities, first, second)).toEqual({ kind: 'error', field, message });
  });
});

describe('as duas cidades do endereço', () => {
  it('com as duas, os campos preenchidos e a comparação', () => {
    expect(choiceOf(cities, '2312908', '2304400')).toEqual({
      typed: { first: 'Sobral (CE)', second: 'Fortaleza (CE)' }, error: null, pair: { first: sobral, second: fortaleza },
    });
  });

  it('sem nenhuma ou com uma só, falta escolher, e ninguém errou nada', () => {
    expect(choiceOf(cities, null, null)).toEqual({ typed: { first: '', second: '' }, error: null, pair: null });
    expect(choiceOf(cities, '2312908', null)).toEqual({ typed: { first: 'Sobral (CE)', second: '' }, error: null, pair: null });
  });

  it.each([
    ['9999999', '2304400', 'first', 'Não achamos essa cidade nesta base. Escolha um nome da lista.'],
    ['2312908', '9999999', 'second', 'Não achamos essa cidade nesta base. Escolha um nome da lista.'],
    ['2312908', '2312908', 'second', 'Escolha duas cidades diferentes.'],
  ])('%s e %s: o aviso é do campo %s', (first, second, field, message) => {
    const { error, pair } = choiceOf(cities, first, second);
    expect(error).toEqual({ field, message });
    expect(pair).toBeNull();
  });
});
