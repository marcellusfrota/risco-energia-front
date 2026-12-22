import { describe, expect, it } from 'vitest';
import { piratiningaRecent as recent } from '../../../test/fixtures-distributors.ts';
import { recentPeriodLabel, recentSentences } from './series.ts';

describe('o ano corrente ao lado do anterior', () => {
  it('recentPeriodLabel diz os meses de fora', () => {
    expect(recentPeriodLabel({ ...recent, label: 'janeiro a outubro', year: 2026, monthsOut: [9] })).toBe('janeiro a outubro de 2026, sem setembro');
    expect(recentPeriodLabel({ ...recent, label: 'janeiro a outubro', year: 2026, monthsOut: [6, 9] })).toBe('janeiro a outubro de 2026, sem junho e setembro');
    expect(recentPeriodLabel({ ...recent, label: 'janeiro a setembro', year: 2026, monthsOut: [] })).toBe('janeiro a setembro de 2026');
  });

  it('recentSentences compara com os mesmos meses do ano anterior', () => {
    expect(recentSentences(recent)).toEqual([
      'De janeiro a outubro de 2026, sem setembro, cada consumidor ficou em média 2,6 horas sem energia, em 1,4 interrupções.',
      'Nos mesmos meses de 2025, foram 2,3 horas, em 1,2 interrupções.',
    ]);
  });

  it('sem 2026, uma frase só', () => {
    expect(recentSentences(null)).toEqual(['Ainda não há meses deste ano publicados.']);
    const empty = { ...recent, current: { ...recent.current, hours: null } };
    expect(recentSentences(empty)).toEqual(['Ainda não há registros suficientes de janeiro a outubro de 2026, sem setembro.']);
  });
});
