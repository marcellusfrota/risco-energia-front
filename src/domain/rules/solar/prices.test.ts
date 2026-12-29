import { describe, expect, it } from 'vitest';
import { enelCeTariff } from '../../../test/fixtures-solar.ts';
import { priceBasis } from './prices.ts';

const enel = { name: 'Enel CE', tariff: enelCeTariff };
const TODAY = '2026-12-29';

describe('o preço do kWh usado na conta', () => {
  it('o da ANEEL, com a distribuidora, a data e quando foi conferido', () => {
    expect(priceBasis({ own: null, distributor: enel }, TODAY)).toEqual({
      price: 0.70175,
      source: 'aneel',
      sentence: 'Preço usado: R$ 0,70 por kWh, sem impostos, da Enel CE, em vigor desde 26/08/2026. Conferido na ANEEL em 29/12/2026.',
      warning: null,
    });
  });

  it('o da conta da pessoa vale mais que o da ANEEL', () => {
    expect(priceBasis({ own: 0.95, distributor: enel }, TODAY)).toEqual({
      price: 0.95, source: 'own', sentence: 'Preço usado: R$ 0,95 por kWh, da sua conta.', warning: null,
    });
  });

  it('vale até o último dia; depois dele, avisa', () => {
    expect(priceBasis({ own: null, distributor: enel }, '2027-04-21').warning).toBeNull();
    expect(priceBasis({ own: null, distributor: enel }, '2027-04-22').warning).toBe(
      'Este preço valia até 21/04/2027, e o novo ainda não chegou aqui.',
    );
  });

  it('sem distribuidora ou sem preço dela, não inventa', () => {
    const none = { price: null, source: null, sentence: null, warning: null };
    expect(priceBasis({ own: null, distributor: null }, TODAY)).toEqual(none);
    expect(priceBasis({ own: null, distributor: { name: 'Enel CE' } }, TODAY)).toEqual(none);
    expect(priceBasis({ own: null, distributor: { name: 'Enel CE', tariff: null } }, TODAY)).toEqual(none);
  });
});
