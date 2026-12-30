import { describe, expect, it } from 'vitest';
import { brasiliaSide, fortalezaSide, saoPauloSide, sobralSide, SP_MONTHS, withCity } from '../../../test/fixtures-compare.ts';
import { monthsLabel, sharedHours } from './sharedHours.ts';

const rounded = (values: readonly number[] | undefined) => values?.map((value) => Math.round(value * 1000) / 1000);

describe('horas nos meses que as duas cidades têm', () => {
  it('no mesmo estado, somam a ficha inteira', () => {
    const shared = sharedHours(sobralSide, fortalezaSide);
    expect(shared?.months).toHaveLength(12);
    expect(rounded(shared?.hours)).toEqual([8.9, 4.9]);
    expect(shared?.partial).toBe(false);
  });

  it.each([['Fortaleza', fortalezaSide, 4.03], ['Brasília', brasiliaSide, 4.35]] as const)(
    '%s com São Paulo: de janeiro a outubro, sem setembro, nas duas ordens',
    (_, side, hours) => {
      const shared = sharedHours(side, saoPauloSide);
      expect(shared?.months).toEqual(SP_MONTHS);
      expect(rounded(shared?.hours)).toEqual([hours, 5.022]);
      expect(shared?.partial).toBe(true);
      expect(rounded(sharedHours(saoPauloSide, side)?.hours)).toEqual([5.022, hours]);
    },
  );

  it('sem as horas de cada mês, valem as da ficha, se as fichas têm os mesmos meses', () => {
    const old = withCity(sobralSide, { monthlyHours: null });
    expect(sharedHours(old, fortalezaSide)).toEqual({ months: sharedHours(sobralSide, fortalezaSide)?.months, hours: [8.9, 4.9], partial: false });
    expect(sharedHours(old, saoPauloSide)).toBeNull();
    expect(sharedHours(fortalezaSide, withCity(saoPauloSide, { monthlyHours: null }))).toBeNull();
  });

  it('sem nenhum mês em comum ou sem horas, não há comparação', () => {
    expect(sharedHours(fortalezaSide, withCity(saoPauloSide, { monthlyHours: [{ month: '2024-01', hours: 1 }] }))).toBeNull();
    expect(sharedHours(withCity(sobralSide, { hours: null, monthlyHours: null }), fortalezaSide)).toBeNull();
  });
});

describe('os meses por extenso', () => {
  it.each([
    [['2025-11', '2025-12', '2026-01'], 'de novembro de 2025 a janeiro de 2026'],
    [['2026-01', '2026-02', '2026-03'], 'de janeiro a março de 2026'],
    [SP_MONTHS, 'de janeiro a outubro de 2026, sem setembro'],
    [['2025-11', '2026-02'], 'de novembro de 2025 a fevereiro de 2026, sem dezembro e janeiro'],
    [['2026-10'], 'em outubro de 2026'],
  ])('%s', (months, label) => {
    expect(monthsLabel(months)).toBe(label);
  });
});
