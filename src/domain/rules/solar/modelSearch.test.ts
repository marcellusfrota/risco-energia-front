import { describe, expect, it } from 'vitest';
import { fridgeModels } from '../../../test/fixtures-solar.ts';
import { indexModels, searchModels } from './modelSearch.ts';

const index = indexModels(fridgeModels.items);
const names = (text: string, limit = 20) => searchModels(index, text, limit).items.map((m) => `${m.brand} ${m.model}`);

describe('busca de modelo', () => {
  it('sem texto, começa a lista em ordem alfabética, sem destacar marca', () => {
    expect(names('')).toEqual(['Marca A Frio 300', 'Marca Á Frio 320', 'Marca B Gelo 400']);
  });

  it('acha por marca, modelo ou tamanho, sem acento, sem caixa e em qualquer ordem', () => {
    expect(names('frio marca')).toEqual(['Marca A Frio 300', 'Marca Á Frio 320']);
    expect(names('400 MARCA')).toEqual(['Marca B Gelo 400']);
    expect(names('gelo400')).toEqual(['Marca B Gelo 400']);
    expect(names('brastemp')).toEqual([]);
  });

  it('mostra até o limite e diz quantos achou', () => {
    expect(names('marca', 2)).toHaveLength(2);
    expect(searchModels(index, 'marca', 2).total).toBe(3);
  });
});
