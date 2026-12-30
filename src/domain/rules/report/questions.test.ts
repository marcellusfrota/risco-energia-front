import { describe, expect, it } from 'vitest';
import { ceReportMeta, sobral } from '../../../test/fixtures-report.ts';
import type { Municipality } from '../../models/municipality.ts';
import { reportQuestions } from './questions.ts';

const ask = (change: Partial<Municipality> = {}) => reportQuestions({ ...sobral, ...change }, ceReportMeta);
const years = (previousHours: number, hours: number, monthsOut: readonly number[] = []) => ({
  yearComparison: { year: 2026, label: 'janeiro a outubro', monthsOut, previousHours, hours },
});
const PRIORITY = 'Hospital, posto de saúde, escola e bombeamento de água têm prioridade quando a luz cai? Como a prefeitura avisa quais são?';

it('Sobral: circuito, ano, causa e prioridade; o mês não coube', () => {
  expect(ask()).toEqual([
    'O circuito SBC01L5 ficou 45,3 horas sem luz, cerca de 5 vezes a média da cidade. O que aconteceu nele e que obra está prevista?',
    'De janeiro a outubro, as horas sem luz subiram de 7,0 em 2025 para 8,6 em 2026. O que explica a diferença?',
    'Cerca de metade das horas veio de problemas na própria rede. Que obras e trocas de equipamento estão previstas para Sobral?',
    PRIORITY,
  ]);
});

describe('circuito', () => {
  const only = (hours: number, customers = 1000) => ask({
    ...years(8, 8), hours: 10,
    circuits: sobral.circuits.slice(0, 2).map((c, i) => (i === 0 ? { ...c, code: 'PIOR', hours, customers } : { ...c, hours: 9 })),
  })[0];

  it.each([
    [15, '15,0', '1,5 vez'], [19.4, '19,4', '1,9 vez'], [19.6, '19,6', '2 vezes'], [20, '20,0', '2 vezes'],
    [24, '24,0', '2,4 vezes'], [29.6, '29,6', 'cerca de 3 vezes'], [36, '36,0', 'cerca de 4 vezes'],
  ])('%f horas numa cidade de 10: %s horas, %s a média', (hours, shown, times) => {
    expect(only(hours)).toContain(`ficou ${shown} horas sem luz, ${times} a média da cidade.`);
  });

  it('abaixo de uma vez e meia, ou com menos de 1.000 consumidores, não pergunta', () => {
    expect(only(14.9)).not.toContain('PIOR');
    expect(only(30, 999)).not.toContain('PIOR');
  });

  it('com um circuito só na cidade, ele é a própria média: não pergunta', () => {
    expect(ask({ circuits: sobral.circuits.slice(1, 2) }).join(' ')).not.toContain('O circuito');
  });
});

describe('ano anterior', () => {
  it('subiu ou caiu 1 hora e 10%, ou mais', () => {
    expect(ask(years(8, 9))[1]).toContain('subiram de 8,0 em 2025 para 9,0 em 2026');
    expect(ask(years(9, 8, [9]))[1]).toBe(
      'De janeiro a outubro, sem setembro, as horas sem luz caíram de 9,0 em 2025 para 8,0 em 2026. O que foi feito, e o que falta fazer?',
    );
  });

  it.each([[8, 8.9], [20, 21.5], [5, 5], [21.5, 20]])('de %f para %f: diferença pequena, sem pergunta', (before, now) => {
    expect(ask(years(before, now)).join(' ')).not.toMatch(/subiram|caíram/);
  });

  it('sem comparação da cidade, não pergunta', () => {
    expect(ask({ yearComparison: null }).join(' ')).not.toMatch(/subiram|caíram/);
  });
});

describe('causa principal', () => {
  const cause = (mainCause: number, share: number) => {
    const causeShares = [0, 0, 0, 0].map((_, i) => (i === mainCause ? share : (1 - share) / 3));
    return ask({ causeShares, highlights: { ...sobral.highlights, mainCause } })[2];
  };

  it.each([
    [0, 0.7, 'A maior parte das horas veio da natureza. Como estão a poda e a limpeza da rede em Sobral, e o que cabe à prefeitura?'],
    [1, 0.4, 'A maior fatia das horas veio de problemas na própria rede. Que obras e trocas de equipamento estão previstas para Sobral?'],
    [2, 0.5, 'Cerca de metade das horas veio de ações de terceiros. Onde se concentram as batidas em postes e os furtos, e como a prefeitura pode ajudar?'],
    [3, 0.6, 'A maior parte das horas veio de outras causas. Que causas são essas, e o que está sendo feito?'],
  ])('causa %i', (index, share, text) => {
    expect(cause(index, share)).toBe(text);
  });
});

describe('mês', () => {
  const quiet = { ...years(8, 8), highlights: { ...sobral.highlights, peakMonth: 3 } };

  it('entra quando cabe e concentra 15% ou mais, com o período de onde veio', () => {
    expect(ask(quiet)[2]).toBe('De 2018 a 2025, março concentrou 18% das horas sem luz. O que é feito na rede antes dele?');
    expect(ask(quiet)).toHaveLength(4);
  });

  it('abaixo de 15% ou sem mês de pico, não entra', () => {
    expect(ask({ ...quiet, monthShares: sobral.monthShares.map((s) => Math.min(s, 0.149)) }).join(' ')).not.toContain('março');
    expect(ask({ ...quiet, highlights: { ...sobral.highlights, peakMonth: null } }).join(' ')).not.toContain('concentrou');
  });
});

it('sem nada que chame a atenção, sobra a pergunta que serve a toda cidade', () => {
  expect(ask({
    circuits: [], yearComparison: null, hours: 0, monthShares: Array<number>(12).fill(0),
    highlights: { peakMonth: null, rainySeasonShare: null, mainCause: null },
  })).toEqual([PRIORITY]);
});
