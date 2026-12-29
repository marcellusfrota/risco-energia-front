import { describe, expect, it } from 'vitest';
import { applianceTypes } from '../../../test/fixtures-solar.ts';
import { budgetSentence } from './budget.ts';
import { commonHouse } from './house.ts';
import { warnings } from './warnings.ts';

const items = commonHouse(applianceTypes);
const ids = (change: Partial<Parameters<typeof warnings>[0]> = {}) =>
  warnings({ mode: 'grid', items, priceSource: 'aneel', ...change }).map(({ id }) => id);

describe('avisos junto do resultado', () => {
  it('com a rede e o preço da ANEEL, os quatro', () => {
    expect(ids()).toEqual(['approximate', 'billStays', 'withoutTaxes', 'motor']);
    expect(warnings({ mode: 'grid', items, priceSource: 'aneel' })[0]?.text).toBe(
      'Valor aproximado, de acordo com a lista que você cadastrou. Não substitui o projeto de um profissional.',
    );
  });

  it('sem a rede não há conta; com o preço da pessoa, os impostos já entraram', () => {
    expect(ids({ mode: 'offGrid' })).toEqual(['approximate', 'withoutTaxes', 'motor']);
    expect(ids({ priceSource: 'own' })).toEqual(['approximate', 'billStays', 'motor']);
    expect(ids({ priceSource: null })).toEqual(['approximate', 'billStays', 'motor']);
  });

  it('o do motor só vale para o que o inversor vai ligar', () => {
    const unplugged = items.map((item) => ({ ...item, inOutage: false }));
    expect(ids({ items: unplugged })).not.toContain('motor');
    expect(ids({ items: unplugged, mode: 'offGrid' })).toContain('motor');
  });
});

describe('orçamento comparado com a conta de luz', () => {
  it('em anos e meses do gasto calculado', () => {
    expect(budgetSentence(20_000, 215.7)).toBe('R$ 20.000 equivalem a 7 anos e 8 meses do gasto calculado aqui.');
    expect(budgetSentence(215.7 * 12, 215.7)).toBe('R$ 2.588 equivalem a 1 ano do gasto calculado aqui.');
    expect(budgetSentence(500, 215.7)).toBe('R$ 500 equivalem a 2 meses do gasto calculado aqui.');
    expect(budgetSentence(100, 215.7)).toBe('R$ 100 equivalem a menos de 1 mês do gasto calculado aqui.');
  });

  it('sem gasto, sem comparação', () => {
    expect(budgetSentence(20_000, 0)).toBeNull();
  });
});
