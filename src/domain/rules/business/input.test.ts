import { describe, expect, it } from 'vitest';
import { type BusinessInput, FIRST_INPUT, readBusiness, tidyAmount, withOpens } from './input.ts';
import { WRONG } from './texts.ts';

const typed = (change: Partial<BusinessInput>): BusinessInput => ({ ...FIRST_INPUT, amount: '50.000', ...change });

describe('ler o que a pessoa digitou', () => {
  it('começa de segunda a sábado, das 8h às 18h, com as vendas do mês', () => {
    expect(readBusiness(typed({}))).toEqual({
      kind: 'ok',
      money: { kind: 'monthlySales', amount: 50_000 },
      outageCost: null,
      schedule: { days: [0, 1, 2, 3, 4, 5], opens: 8, closes: 18 },
    });
  });

  it.each([['1.500', 1500], ['50 mil', 50_000], ['R$ 1.200,50', 1200.5], ['1,5', 1.5]])('"%s" é %d', (amount, value) => {
    expect(readBusiness(typed({ amount }))).toMatchObject({ money: { amount: value } });
  });

  it.each(['', '  ', '0', 'muito', '-5', '1e9', '99.000.000.000'])('"%s" não serve como vendas', (amount) => {
    expect(readBusiness(typed({ amount }))).toEqual({ kind: 'error', field: 'amount', message: WRONG.monthlySales });
    expect(readBusiness(typed({ amount, moneyKind: 'perHour' }))).toEqual({ kind: 'error', field: 'amount', message: WRONG.perHour });
  });

  it('custo em branco ou zero fica de fora; o que não é número é erro', () => {
    expect(readBusiness(typed({ outageCost: ' ' }))).toMatchObject({ outageCost: null });
    expect(readBusiness(typed({ outageCost: '0' }))).toMatchObject({ outageCost: null });
    expect(readBusiness(typed({ outageCost: '500' }))).toMatchObject({ outageCost: 500 });
    expect(readBusiness(typed({ outageCost: 'abc' }))).toEqual({ kind: 'error', field: 'outageCost', message: WRONG.outageCost });
  });

  it('os dias escolhidos saem em ordem; sem nenhum, é erro', () => {
    expect(readBusiness(typed({ daysId: 'custom', customDays: [6, 1] }))).toMatchObject({ schedule: { days: [1, 6] } });
    expect(readBusiness(typed({ daysId: 'custom', customDays: [] }))).toEqual({ kind: 'error', field: 'days', message: WRONG.days });
  });

  it('todos os dias, de segunda a sexta', () => {
    expect(readBusiness(typed({ daysId: 'everyDay' }))).toMatchObject({ schedule: { days: [0, 1, 2, 3, 4, 5, 6] } });
    expect(readBusiness(typed({ daysId: 'weekdays' }))).toMatchObject({ schedule: { days: [0, 1, 2, 3, 4] } });
  });
});

describe('a hora de abrir', () => {
  it('muda sozinha, sem mexer na de fechar', () => {
    expect(withOpens(FIRST_INPUT, 9)).toEqual({ ...FIRST_INPUT, opens: 9 });
  });

  it('se cair na hora de fechar, o negócio fica aberto pelo mesmo tempo, e não 24 horas', () => {
    expect(withOpens(FIRST_INPUT, 18)).toMatchObject({ opens: 18, closes: 4 });
    expect(withOpens({ ...FIRST_INPUT, opens: 18, closes: 2 }, 2)).toMatchObject({ opens: 2, closes: 10 });
  });

  it('quem não fecha continua sem fechar, e o dia inteiro conta a partir da meia-noite', () => {
    const always = typed({ opens: 8, closes: null, daysId: 'weekdays' });
    expect(withOpens(always, 6).closes).toBeNull();
    expect(readBusiness(always)).toMatchObject({ schedule: { days: [0, 1, 2, 3, 4], opens: 0, closes: 0 } });
  });
});

describe('o valor com os pontos', () => {
  it('como se escreve no Brasil; o que não é número fica como está', () => {
    expect(tidyAmount('50000')).toBe('50.000');
    expect(tidyAmount(' 1,5 mil ')).toBe('1.500');
    expect(tidyAmount('80.5')).toBe('80,50');
    expect(tidyAmount('')).toBe('');
    expect(tidyAmount('uns 500')).toBe('uns 500');
  });
});
