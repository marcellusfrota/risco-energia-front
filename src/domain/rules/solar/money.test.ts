import { describe, expect, it } from 'vitest';
import { enelCeTariff, enelSpTariff } from '../../../test/fixtures-solar.ts';
import { bill, budgetTime, isBelowMinimum, solarBillRange } from './money.ts';

const MONTH = 307.38;
const ce = { price: enelCeTariff.full, tariff: enelCeTariff, connection: 'single' } as const;

describe('gasto sem painéis', () => {
  it('por mês, por ano e em 10 anos', () => {
    const spent = bill(MONTH, enelCeTariff.full);
    expect(spent.month).toBeCloseTo(215.7, 1);
    expect(spent.year).toBeCloseTo(2588.5, 0);
    expect(spent.decade).toBeCloseTo(25_885, -1);
  });
});

describe('conta com painéis', () => {
  it('Fortaleza em 2027: de R$ 21 a R$ 106; em 2026, até R$ 52', () => {
    const in2027 = solarBillRange(MONTH, ce, 2027);
    expect(in2027?.low).toBeCloseTo(21.05, 2);
    expect(in2027?.high).toBeCloseTo(105.68, 1);
    expect(solarBillRange(MONTH, ce, 2026)?.high).toBeCloseTo(52.32, 1);
  });

  it('São Paulo em 2027: de R$ 24 a R$ 106', () => {
    const range = solarBillRange(MONTH, { price: enelSpTariff.full, tariff: enelSpTariff, connection: 'single' }, 2027);
    expect(range?.low).toBeCloseTo(23.68, 2);
    expect(range?.high).toBeCloseTo(105.92, 1);
  });

  it('o mínimo sobe com o tipo de ligação, e o encargo se soma a ele', () => {
    expect(solarBillRange(MONTH, { ...ce, connection: 'two' }, 2027)?.low).toBeCloseTo(35.09, 2);
    // Trifásica: o mínimo (R$ 70,18) passa do Fio B (R$ 65,40); o encargo se soma a ele.
    const three = solarBillRange(MONTH, { ...ce, connection: 'three' }, 2027);
    expect(three?.low).toBeCloseTo(70.18, 1);
    expect(three?.high).toBeCloseTo(70.18 + 40.27, 1);
    const small = solarBillRange(110, { ...ce, connection: 'three' }, 2027);
    // A regra permite: o encargo se soma ao mínimo, e a conta de quem gasta pouco pode até subir.
    expect(small?.high).toBeCloseTo(70.18 + 14.41, 1);
  });

  it('com o preço da conta da pessoa, as partes sobem na mesma proporção', () => {
    const own = solarBillRange(MONTH, { ...ce, price: enelCeTariff.full * 1.3 }, 2027);
    expect(own?.high).toBeCloseTo(105.68 * 1.3, 0);
    expect(own?.low).toBeCloseTo(21.05 * 1.3, 1);
  });

  it('sem a tarifa, ou sem regra para o ano, não há conta', () => {
    expect(solarBillRange(MONTH, { ...ce, tariff: null }, 2027)).toBeNull();
    expect(solarBillRange(MONTH, ce, 2029)).toBeNull();
  });

  it('consumo até o mínimo da ligação: os painéis não baixam a conta', () => {
    expect(isBelowMinimum(30, 'single')).toBe(true);
    expect(isBelowMinimum(31, 'single')).toBe(false);
    expect(isBelowMinimum(90, 'three')).toBe(true);
  });
});

describe('orçamento', () => {
  it('em anos e meses do gasto de hoje, sem arredondar para cima', () => {
    expect(budgetTime(20_000, 215.7)).toEqual({ years: 7, months: 8 });
    expect(budgetTime(2588.4, 215.7)).toEqual({ years: 1, months: 0 });
    expect(budgetTime(100, 215.7)).toEqual({ years: 0, months: 0 });
  });

  it('sem gasto ou sem valor, não há resposta', () => {
    expect(budgetTime(20_000, 0)).toBeNull();
    expect(budgetTime(0, 215.7)).toBeNull();
  });
});
