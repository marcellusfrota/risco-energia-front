import { describe, expect, it } from 'vitest';
import { neoenergiaBrasiliaPage } from '../../../test/fixtures-df.ts';
import { piratiningaPage } from '../../../test/fixtures-distributors.ts';
import { accuracySentence, formatPer100, freshnessSentences, hasShortCut, per100, qualitySentence } from './openData.ts';

const quality = piratiningaPage.dataQuality;

describe('dados abertos da distribuidora', () => {
  it('de cada 100', () => {
    expect(per100(140, 1000)).toBe(14);
    expect(per100(1, 0)).toBe(0);
  });

  it('com 1 em cada 100, a frase fica no singular', () => {
    const year = { year: 2026, read: 100, nearDuplicates: 0, withoutSingleCircuit: 1, shortSegments: 1, kept: 98, causesWithoutGroup: 0, repeatedCodes: 0 };
    expect(qualitySentence(year)).toBe(
      'Em 2026, de cada 100 registros lidos, 0 eram quase repetidos, 1 durava menos de 3 minutos e 1 não chegava a um único circuito; ficaram 98.',
    );
  });

  it('de cada 100, escrito: nem zero nem cem quando o arredondamento esconderia registros', () => {
    expect(formatPer100(140, 1000)).toBe('14');
    expect(formatPer100(0, 950)).toBe('0');
    expect(formatPer100(2, 950)).toBe('menos de 1');
    expect(formatPer100(99_990, 100_000)).toBe('mais de 99');
    expect(formatPer100(1000, 1000)).toBe('100');
    expect(formatPer100(null, 1000)).toBe('—');
    expect(formatPer100(1, 0)).toBe('0');
  });

  it('qualidade dos registros de um ano', () => {
    expect(qualitySentence({ year: 2026, read: 1000, nearDuplicates: 140, withoutSingleCircuit: 40, shortSegments: null, kept: 820, causesWithoutGroup: 0, repeatedCodes: 0 }))
      .toBe('Em 2026, de cada 100 registros lidos, 14 eram quase repetidos e 4 não chegavam a um único circuito; ficaram 82.');
  });

  it('com a duração mínima, a frase conta também as interrupções curtas', () => {
    expect(qualitySentence({ year: 2026, read: 1000, nearDuplicates: 10, withoutSingleCircuit: 40, shortSegments: 120, kept: 830, causesWithoutGroup: 0, repeatedCodes: 0 }))
      .toBe('Em 2026, de cada 100 registros lidos, 1 era quase repetido, 12 duravam menos de 3 minutos e 4 não chegavam a um único circuito; ficaram 83.');
    expect(hasShortCut(neoenergiaBrasiliaPage.dataQuality)).toBe(true);
    expect(hasShortCut(quality)).toBe(false);
  });

  it('acerto do município informado', () => {
    expect(accuracySentence({ year: 2026, hits: 92, total: 100 }))
      .toBe('Em 2026, o município informado no registro bate com o do circuito em 92 de cada 100 registros.');
    expect(accuracySentence(null)).toBeNull();
  });

  it('as frases também não arredondam registros para zero nem para cem (Enel CE, 2026)', () => {
    expect(qualitySentence({ year: 2026, read: 326207, nearDuplicates: 12, withoutSingleCircuit: 373, shortSegments: null, kept: 325822, causesWithoutGroup: 0, repeatedCodes: 0 }))
      .toBe('Em 2026, de cada 100 registros lidos, menos de 1 eram quase repetidos e menos de 1 não chegavam a um único circuito; ficaram mais de 99.');
    expect(accuracySentence({ year: 2026, hits: 996, total: 1000 }))
      .toBe('Em 2026, o município informado no registro bate com o do circuito em mais de 99 de cada 100 registros.');
  });

  it('frescor, atraso e meses sem dado', () => {
    expect(freshnessSentences(quality, 2018)).toEqual([
      'Os dados vão até 31/10/2026.',
      'O arquivo da ANEEL baixado em 14/12/2026 trazia dados até 31/10/2026: 44 dias de atraso.',
      'Junho de 2022, outubro de 2024 e setembro de 2026 ficaram sem dado: a distribuidora quase não publicou registros nesses meses, e nada é estimado no lugar.',
    ]);
  });

  it('um mês só, no singular; nenhum mês; sem o retrato da ANEEL', () => {
    expect(freshnessSentences({ ...quality, missingMonths: ['2022-06-01'] }, 2018).at(-1))
      .toBe('Junho de 2022 ficou sem dado: a distribuidora quase não publicou registros nesse mês, e nada é estimado no lugar.');
    expect(freshnessSentences({ ...quality, missingMonths: [] }, 2018).at(-1)).toBe('Nenhum mês ficou sem dado desde 2018.');
    expect(freshnessSentences({ ...quality, snapshot: null }, 2018)).toHaveLength(2);
  });
});
