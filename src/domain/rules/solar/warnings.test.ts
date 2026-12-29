import { describe, expect, it } from 'vitest';
import { commonHouse } from '../../../test/fixtures-solar.ts';
import { budgetCaveat, budgetSentence } from './budget.ts';
import { warnings } from './warnings.ts';

const items = commonHouse;
const ids = (change: Partial<Parameters<typeof warnings>[0]> = {}) =>
  warnings({ mode: 'grid', items, priceSource: 'aneel', ...change }).map(({ id }) => id);

describe('avisos da folha para imprimir', () => {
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
  it('por quanto tempo o dinheiro pagaria a conta de hoje', () => {
    const today = 'você pagaria a sua conta de luz de hoje, de R$ 216 por mês, durante';
    expect(budgetSentence(20_000, 215.7)).toBe(`Com R$ 20.000 ${today} 7 anos e 8 meses.`);
    expect(budgetSentence(215.7 * 12, 215.7)).toBe(`Com R$ 2.588 ${today} 1 ano.`);
    expect(budgetSentence(500, 215.7)).toBe(`Com R$ 500 ${today} 2 meses.`);
    expect(budgetSentence(100, 215.7)).toBe('R$ 100 é menos que um mês da sua conta de luz de hoje, de R$ 216.');
  });

  it('não é o tempo para se pagar: com a rede, uma parte da conta continua; sem ela, não há conta', () => {
    expect(budgetCaveat('grid')).toBe(
      'Esse não é o tempo para o sistema se pagar. Mesmo com painéis solares, uma parte da conta de luz continua. Manutenção e troca de peças também ficam de fora.',
    );
    expect(budgetCaveat('offGrid')).toBe('Esse não é o tempo para o sistema se pagar. Manutenção e troca de peças ficam de fora.');
  });

  it('sem gasto, sem comparação', () => {
    expect(budgetSentence(20_000, 0)).toBeNull();
  });
});
