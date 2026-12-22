import { describe, expect, it } from 'vitest';
import { BAND_LABELS, BAND_RULE, citiesIntro } from './cities.ts';

describe('cidades da distribuidora', () => {
  it('faixas em texto e a regra delas', () => {
    expect(BAND_LABELS).toEqual({ below: 'abaixo da média', near: 'perto da média', above: 'acima da média' });
    expect(BAND_RULE).toBe('Abaixo da média: menos de 0,8 vez a média da distribuidora. Perto da média: de 0,8 a 1,25. Acima da média: mais de 1,25.');
  });

  it('a média, a razão e de onde vêm as horas', () => {
    expect(citiesIntro('CPFL Piratininga', 2.4, 'janeiro a outubro de 2026')).toEqual([
      'A média da CPFL Piratininga foi de 2,4 horas sem energia por consumidor, de janeiro a outubro de 2026.',
      'A razão compara cada cidade com essa média: 1 é igual à média; 1,25 é 25% a mais.',
      'As horas de cada cidade contam só os circuitos da CPFL Piratininga.',
    ]);
  });

  it('sem média, uma frase só', () => {
    expect(citiesIntro('Enel CE', null, 'x')).toEqual(['Não há registros suficientes para calcular a média da Enel CE.']);
  });
});
