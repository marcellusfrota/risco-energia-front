import { describe, expect, it } from 'vitest';
import { daytimeProfile } from '../../../test/fixtures-hours.ts';
import { type BusinessPlace, businessEstimate, type Money } from './estimate.ts';
import { MONDAY_TO_SATURDAY, type Schedule } from './schedule.ts';

const shop: Schedule = { days: MONDAY_TO_SATURDAY, opens: 8, closes: 18 };
const fortaleza: BusinessPlace = { hours: 4.9, interruptions: 3.6 };
const sales = (amount: number): Money => ({ kind: 'monthlySales', amount });
const estimate = (place: BusinessPlace, money: Money, outageCost: number | null = null, schedule = shop) =>
  businessEstimate({ place, profile: daytimeProfile, schedule, money, outageCost });

describe('a conta do negócio', () => {
  it('Fortaleza, R$ 50 mil por mês, segunda a sábado, das 8h às 18h: 2 horas e R$ 380', () => {
    expect(estimate(fortaleza, sales(50_000))).toEqual({ openHours: 2, amount: 380, outages: null, total: 380 });
  });

  it('Guaramiranga: 25 horas e R$ 4.800', () => {
    expect(estimate({ hours: 61.1, interruptions: 30 }, sales(50_000))).toMatchObject({ openHours: 25, amount: 4800 });
  });

  it('com o valor por hora, não usa as horas da semana', () => {
    const perHour: Money = { kind: 'perHour', amount: 200 };
    expect(estimate(fortaleza, perHour).amount).toBe(400);
  });

  it('o custo a cada queda usa o número inteiro de quedas, e o total soma o que aparece', () => {
    expect(estimate(fortaleza, sales(50_000), 500)).toEqual({
      openHours: 2, amount: 380, outages: { count: 2, each: 500, cost: 1000 }, total: 1380,
    });
  });

  it('menos de meia queda ainda conta uma', () => {
    expect(estimate({ hours: 1, interruptions: 0.4 }, sales(50_000), 500).outages).toEqual({ count: 1, each: 500, cost: 500 });
  });

  it('sem nenhuma queda na cidade, não há custo de queda', () => {
    expect(estimate({ hours: 0, interruptions: 0 }, sales(50_000), 500)).toEqual({ openHours: 0, amount: 0, outages: null, total: 0 });
  });

  it('pouco tempo aberto vira "menos de meia hora", e não zero', () => {
    const brief = estimate({ hours: 0.4, interruptions: 1 }, sales(3000));
    expect(brief.openHours).toBe(0);
    expect(brief.amount).toBeGreaterThan(0);
  });

  it('24 horas todos os dias usa todas as horas da cidade', () => {
    const always: Schedule = { days: [0, 1, 2, 3, 4, 5, 6], opens: 0, closes: 0 };
    expect(estimate({ hours: 12, interruptions: 5 }, { kind: 'perHour', amount: 100 }, null, always))
      .toMatchObject({ openHours: 12, amount: 1200 });
  });
});
