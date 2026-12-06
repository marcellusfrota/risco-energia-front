import { describe, expect, it } from 'vitest';
import { MONTHS_LONG, MONTHS_SHORT } from './months.ts';
import { formatInteger, formatNumber, formatPercent, formatSignedPercent } from './numbers.ts';
import { capitalize, compareNames, normalizeName, plural } from './text.ts';

describe('números em pt-BR (iguais à v1)', () => {
  it('formata com casas fixas e traço para nulo', () => {
    expect(formatNumber(14.25)).toBe('14,3');
    expect(formatNumber(3, 1)).toBe('3,0');
    expect(formatNumber(1234.5, 1)).toBe('1.234,5');
    expect(formatNumber(null)).toBe('—');
  });

  it('formata inteiros e percentuais', () => {
    expect(formatInteger(1234567.4)).toBe('1.234.567');
    expect(formatInteger(undefined)).toBe('—');
    expect(formatPercent(0.376)).toBe('38%');
    expect(formatPercent(0)).toBe('0%');
    expect(formatPercent(null)).toBe('—');
  });

  it('põe sinal só fora da zona morta, com o menos tipográfico', () => {
    expect(formatSignedPercent(0.12)).toBe('+12%');
    expect(formatSignedPercent(-0.2)).toBe('−20%');
    expect(formatSignedPercent(0.004)).toBe('0%');
    expect(formatSignedPercent(null)).toBe('—');
  });
});

describe('textos', () => {
  it('maiúscula, plural e nomes sem acento', () => {
    expect(capitalize('janeiro')).toBe('Janeiro');
    expect(plural(1, 'circuito', 'circuitos')).toBe('circuito');
    expect(plural(2, 'circuito', 'circuitos')).toBe('circuitos');
    expect(normalizeName('  Itapajé ')).toBe('itapaje');
  });

  it('ordena como o leitor espera', () => {
    const names = ['Ubajara', 'Acaraú', 'Abaiara', 'Águia'];
    expect([...names].sort(compareNames)).toEqual(['Abaiara', 'Acaraú', 'Águia', 'Ubajara']);
  });

  it('tem os 12 meses', () => {
    expect(MONTHS_SHORT).toHaveLength(12);
    expect(MONTHS_LONG[2]).toBe('março');
  });
});
