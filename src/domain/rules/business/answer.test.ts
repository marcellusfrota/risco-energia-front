import { describe, expect, it } from 'vitest';
import { fortaleza, meta } from '../../../test/fixtures.ts';
import { daytimeProfile } from '../../../test/fixtures-hours.ts';
import { spMeta } from '../../../test/fixtures-sp.ts';
import type { OutageDuration } from '../../models/duration.ts';
import { type AnswerCase, businessAnswer } from './answer.ts';
import { MONDAY_TO_SATURDAY } from './schedule.ts';

const duration = (minutes: number): OutageDuration => ({
  records: 900, bandShares: [0.6, 0.3, 0.07, 0.03], coversNinetyPercentMinutes: minutes, worstDayShare: 0.1,
});
const base: AnswerCase = {
  city: { ...fortaleza, hours: 4.9, interruptions: 3.6, duration: duration(224) },
  stateDuration: duration(288),
  profile: daytimeProfile,
  meta,
  alone: false,
  money: { kind: 'monthlySales', amount: 50_000 },
  outageCost: null,
  schedule: { days: MONDAY_TO_SATURDAY, opens: 8, closes: 18 },
};
const answer = (change: Partial<AnswerCase> = {}) => {
  const result = businessAnswer({ ...base, ...change });
  if (result === null) throw new Error('sem resposta');
  return result;
};

describe('a resposta para o negócio', () => {
  it('Fortaleza, como no desenho', () => {
    expect(answer()).toEqual({
      reserve: { value: '4 horas', text: 'de gerador ou bateria bastam em 9 de cada 10 quedas de Fortaleza.' },
      reserveNote: null,
      cards: [
        { value: 'Cerca de 2 horas', text: 'sem luz com o negócio aberto, em 12 meses' },
        { value: 'Cerca de R$ 380', text: 'é o que você vende nesse tempo' },
      ],
      total: null,
      schedule: 'Negócio aberto de segunda a sábado, das 8h às 18h.',
      basis:
        'Conta feita com as quedas de Fortaleza de outubro de 2025 a setembro de 2026 e com o horário em que costuma faltar luz no Ceará. ' +
        'É uma estimativa: parte dos clientes volta depois.',
    });
  });

  it('com o custo a cada queda, mostra o cartão e o total', () => {
    const { cards, total } = answer({ outageCost: 500 });
    expect(cards[2]).toEqual({ value: 'R$ 1.000', text: 'em cerca de 2 quedas, a R$ 500 cada' });
    expect(total).toBe('No total, cerca de R$ 1.380.');
    expect(answer({ outageCost: 80.5, city: { ...base.city, interruptions: 1 } }).cards[2])
      .toEqual({ value: 'R$ 80,50', text: 'em cerca de 1 queda' });
  });

  it('com o valor por hora, não fala em vendas nem em clientes', () => {
    const { cards, basis } = answer({ money: { kind: 'perHour', amount: 200 } });
    expect(cards[1]).toEqual({ value: 'Cerca de R$ 400', text: 'é quanto vale esse tempo, a R$ 200 por hora' });
    expect(basis).toMatch(/É uma estimativa\.$/);
  });

  it('São Paulo: 9 meses, e não um ano', () => {
    const { cards, basis } = answer({ meta: spMeta });
    expect(cards[0]?.text).toBe('sem luz com o negócio aberto, em 9 meses');
    expect(basis).toContain('de janeiro a outubro de 2026, sem setembro de 2026, e com o horário');
  });

  it('cidade com poucas quedas usa a reserva do estado e diz por quê', () => {
    const { reserve, reserveNote } = answer({ city: { ...base.city, duration: null } });
    expect(reserve).toEqual({ value: '5 horas', text: 'de gerador ou bateria bastam em 9 de cada 10 quedas no Ceará.' });
    expect(reserveNote).toMatch(/^Fortaleza teve poucas quedas/);
    expect(answer({ city: { ...base.city, duration: null }, stateDuration: null })).toMatchObject({ reserve: null, reserveNote: null });
  });

  it('uma hora ou menos: "basta"; mais de 12: "mais de"', () => {
    const at = (minutes: number) => answer({ city: { ...base.city, duration: duration(minutes) } }).reserve;
    expect(at(80)).toEqual({ value: '1 hora e meia', text: 'de gerador ou bateria basta em 9 de cada 10 quedas de Fortaleza.' });
    expect(at(1000)).toEqual({ value: 'Mais de 12 horas', text: 'de gerador ou bateria para atravessar 9 de cada 10 quedas de Fortaleza.' });
  });

  it('pouco tempo e pouco dinheiro nunca viram zero', () => {
    const { cards } = answer({ city: { ...base.city, hours: 0.3 }, money: { kind: 'monthlySales', amount: 500 } });
    expect(cards.map((card) => card.value)).toEqual(['Menos de meia hora', 'Menos de R$ 1']);
  });

  it('num estado de uma cidade só, não cita o estado', () => {
    expect(answer({ alone: true }).basis).toContain('e com o horário em que costuma faltar luz. ');
  });

  it('sem as horas ou as quedas da cidade, não há conta', () => {
    expect(businessAnswer({ ...base, city: { ...base.city, hours: null } })).toBeNull();
    expect(businessAnswer({ ...base, city: { ...base.city, interruptions: null } })).toBeNull();
  });
});
