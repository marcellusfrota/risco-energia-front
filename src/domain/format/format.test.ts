import { describe, expect, it } from 'vitest';
import { MONTHS_LONG, MONTHS_SHORT } from './months.ts';
import { chanceParts, formatChance, formatInteger, formatNumber, formatPercent, formatShare, formatSignedPercent } from './numbers.ts';
import { capitalize, compareNames, formatList, keepUnits, normalizeName, plural } from './text.ts';

describe('número e unidade na mesma linha', () => {
  it('prende o R$ e a unidade ao número', () => {
    expect(keepUnits('Com R$ 20.000, de R$ 216 por mês')).toBe('Com R$\u00a020.000, de R$\u00a0216 por mês');
    expect(keepUnits('5 painéis solares de 550 W')).toBe('5 painéis solares de 550\u00a0W');
    expect(keepUnits('Uma de 12 V e 100 Ah guarda 1,2 kWh.')).toBe('Uma de 12\u00a0V e 100\u00a0Ah guarda 1,2\u00a0kWh.');
    expect(keepUnits('a partir de 1,7 kW')).toBe('a partir de 1,7\u00a0kW');
  });

  it('não mexe no resto do texto', () => {
    expect(keepUnits('9 de cada 10 quedas acabam em até 4 horas')).toBe('9 de cada 10 quedas acabam em até 4 horas');
    expect(keepUnits('o modelo 12 Watson')).toBe('o modelo 12 Watson');
  });
});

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

  it('chance nunca aparece como 0% nem como 100%: é estimativa, não certeza', () => {
    expect(formatChance(0.376)).toBe('38%');
    expect(formatChance(0.994)).toBe('99%');
    expect(formatChance(0.996)).toBe('mais de 99%');
    expect(formatChance(1)).toBe('mais de 99%');
    expect(formatChance(0.006)).toBe('1%');
    expect(formatChance(0.004)).toBe('menos de 1%');
    expect(formatChance(0)).toBe('menos de 1%');
    expect(formatChance(null)).toBe('—');
    expect(chanceParts(0.998)).toEqual({ qualifier: 'mais de', value: '99%' });
    expect(chanceParts(0.001)).toEqual({ qualifier: 'menos de', value: '1%' });
    expect(chanceParts(0.38)).toEqual({ qualifier: null, value: '38%' });
  });

  it('parcela pequena ganha uma casa, para não sumir como 0%', () => {
    expect(formatShare(0.003)).toBe('0,3%');
    expect(formatShare(0)).toBe('0%');
    expect(formatShare(0.125)).toBe('13%');
    expect(formatShare(null)).toBe('—');
  });

  it('parcela positiva que arredondaria para 0,0% vira "menos de 0,1%", sem parecer zero', () => {
    expect(formatShare(0.0003)).toBe('menos de 0,1%');
    expect(formatShare(0.0005)).toBe('0,1%');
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

  it('lista em português, com "e" antes do último', () => {
    expect(formatList(['junho de 2022', 'outubro de 2024', 'setembro de 2026'])).toBe('junho de 2022, outubro de 2024 e setembro de 2026');
    expect(formatList(['junho'])).toBe('junho');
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
