import { describe, expect, it } from 'vitest';
import { meta } from '../../test/fixtures.ts';
import { dfMeta } from '../../test/fixtures-df.ts';
import { spMeta } from '../../test/fixtures-sp.ts';
import { aboutQuestions, type Question } from './about.ts';
import { damagedAppliances } from './damagedAppliances.ts';

const answer = (list: readonly Question[], question: string) => list.find((x) => x.question === question)?.answer;
const START = 'Por que a ficha do estado de São Paulo começa em janeiro de 2026?';
const SP_NAMES = ['Enel SP', 'CPFL Paulista', 'EDP SP', 'Neoenergia Elektro'];

describe('Sobre com o estado como dado', () => {
  it('Ceará: fontes no singular e o período como antes', () => {
    const list = aboutQuestions(meta, false, 'p', ['Enel CE']);
    expect(answer(list, 'De onde vêm os números?')).toMatch(/^Das interrupções que a distribuidora informa à ANEEL,/);
    expect(answer(list, 'Qual é o período?')).toBe(
      'Horas, interrupções, posição e causas: de outubro de 2025 a setembro de 2026. ' +
        'Meses do ano: média de 2019 a 2025, só anos completos. Chances: estimadas em 5 de dezembro de 2026.',
    );
    expect(list.map((x) => x.question)).not.toContain(START);
  });

  it('São Paulo: plural, mês de fora, meses somados e a pergunta do começo da ficha depois do período', () => {
    const list = aboutQuestions(spMeta, false, 'p', SP_NAMES);
    expect(answer(list, 'De onde vêm os números?')).toMatch(/^Das interrupções que as distribuidoras informam à ANEEL,/);
    expect(answer(list, 'Qual é o período?')).toBe(
      'Horas, interrupções, posição e causas: de janeiro a outubro de 2026, sem setembro de 2026. ' +
        'Setembro de 2026 ficou de fora: alguma distribuidora do estado quase não tem registros publicados nesse mês. ' +
        'São 9 meses, somados sem converter para um ano. ' +
        'Meses do ano: média de 2018 a 2025, só anos completos. Chances: estimadas em 5 de dezembro de 2026.',
    );
    const questions = list.map((x) => x.question);
    expect(questions[questions.indexOf('Qual é o período?') + 1]).toBe(START);
    expect(answer(list, START)).toContain('mais de um terço dos registros de interrupção da Neoenergia Elektro');
    expect(answer(list, START)).toContain('feito com os anos de 2018 a 2025');
    expect(answer(list, START)).toContain('cerca de 60% do total');
  });

  it('duração mínima: o texto diz a regra só onde ela vale', () => {
    const DEC = 'As horas são o DEC oficial?';
    const RELEVANT = 'O que é uma interrupção relevante?';
    const df = aboutQuestions(dfMeta, false, 'p', ['Neoenergia Brasília']);
    expect(answer(df, DEC)).toBe(
      'Não. A conta é parecida com o DEC da ANEEL. Como no DEC, só entram interrupções de 3 minutos ou mais, ' +
        'mas os outros critérios oficiais, como os expurgos, não são aplicados. Por isso os valores são diferentes dos oficiais.',
    );
    expect(answer(df, RELEVANT)).toBe(
      'Um dia em que interrupções não programadas de 3 minutos ou mais atingiram 100 ou mais consumidores do mesmo circuito.',
    );
    const ce = aboutQuestions(meta, false, 'p', ['Enel CE']);
    expect(answer(ce, DEC)).toBe(
      'Não. A conta é parecida com o DEC da ANEEL, mas não aplica os critérios oficiais, como expurgos e duração mínima. ' +
        'Por isso os valores são diferentes dos oficiais.',
    );
    expect(answer(ce, RELEVANT)).toBe(
      'Um dia em que interrupções não programadas atingiram 100 ou mais consumidores do mesmo circuito.',
    );
  });

  it('sem a Elektro, ou com a ficha começando depois de janeiro de 2026, a pergunta sai', () => {
    const noElektro = { ...spMeta, distributors: spMeta.distributors.filter((d) => d.code !== 'elektro') };
    const later = { ...spMeta, sheet: { ...spMeta.sheet, start: '2026-02-01' } };
    for (const m of [noElektro, later]) {
      expect(aboutQuestions(m, false, 'p', []).map((x) => x.question)).not.toContain(START);
    }
  });
});

describe('aparelhos queimados', () => {
  const ask = (names: readonly string[]) => damagedAppliances(names).answer;

  it('uma distribuidora: o pedido vai a ela, pelo nome', () => {
    expect(ask(['Enel CE'])).toContain('peça o ressarcimento à Enel CE, pelo telefone');
  });

  it('duas: a que atende o endereço, com os dois nomes', () => {
    expect(ask(['Neoenergia Elektro', 'EDP SP'])).toContain(
      'peça o ressarcimento à distribuidora que atende o seu endereço (Neoenergia Elektro ou EDP SP), pelo telefone',
    );
  });

  it('nenhuma, ou três ou mais: a que atende o endereço', () => {
    for (const names of [[], SP_NAMES]) {
      expect(ask(names)).toContain('peça o ressarcimento à distribuidora que atende o seu endereço, pelo telefone');
    }
  });
});
