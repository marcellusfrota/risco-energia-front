import { describe, expect, it } from 'vitest';
import { neoenergiaBrasiliaPage } from '../../../test/fixtures-df.ts';
import { enelCePage, piratiningaPage } from '../../../test/fixtures-distributors.ts';
import { openingParagraphs } from './opening.ts';

const CE = { code: 'ce', name: 'Ceará' };
const SP = { code: 'sp', name: 'São Paulo' };

describe('abertura da página da distribuidora', () => {
  it('cidades atendidas, com e sem ficha', () => {
    expect(openingParagraphs(enelCePage, CE)).toEqual([
      'A Enel CE distribui energia em 184 cidades do Ceará.',
      '168 têm ficha própria no Luzômetro; 16 não têm.',
    ]);
  });

  it('cidades divididas, no singular e no plural', () => {
    expect(openingParagraphs(piratiningaPage, SP)).toEqual([
      'A CPFL Piratininga distribui energia em 4 cidades do estado de São Paulo.',
      '3 têm ficha própria no Luzômetro; 1 não tem.',
      '1 dessas cidades também é atendida por outra distribuidora.',
    ]);
    const two = { ...piratiningaPage, header: { ...piratiningaPage.header, dividedMunicipalities: 2 } };
    expect(openingParagraphs(two, SP)[2]).toBe('2 dessas cidades também são atendidas por outra distribuidora.');
  });

  it('todas com ficha', () => {
    const all = { ...enelCePage, header: { ...enelCePage.header, municipalitiesWithoutSheet: 0 } };
    expect(openingParagraphs(all, CE)).toEqual([
      'A Enel CE distribui energia em 168 cidades do Ceará.',
      'Todas têm ficha própria no Luzômetro.',
    ]);
  });

  it('uma cidade só', () => {
    const DF = { code: 'df', name: 'Distrito Federal' };
    expect(openingParagraphs(neoenergiaBrasiliaPage, DF)).toEqual([
      'A Neoenergia Brasília distribui energia em 1 cidade do Distrito Federal.',
      'A cidade tem ficha própria no Luzômetro.',
    ]);
    const without = {
      ...neoenergiaBrasiliaPage,
      header: { ...neoenergiaBrasiliaPage.header, municipalitiesWithSheet: 0, municipalitiesWithoutSheet: 1 },
    };
    expect(openingParagraphs(without, DF)[1]).toBe('A cidade não tem ficha própria no Luzômetro.');
  });
});
