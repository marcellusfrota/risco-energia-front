import { describe, expect, it } from 'vitest';
import { meta, seasonOutlook } from '../../test/fixtures.ts';
import { aboutQuestions } from './about.ts';
import { mechanismArrow, mechanismParagraphs, mechanismTrend, seasonWarnings } from './season.ts';

describe('quadra chuvosa', () => {
  it('tendência e seta com zona morta de 1%', () => {
    expect(mechanismTrend(-0.2)).toBe('cair');
    expect(mechanismTrend(0.004)).toBe('ficar parecidas');
    expect(mechanismTrend(null)).toBe('ficar parecidas');
    expect(mechanismArrow(0.1)).toBe('↑');
    expect(mechanismArrow(-0.1)).toBe('↓');
  });

  it('avisa do cenário fora do clima medido e da quadra mais seca', () => {
    // Na fixture, a quadra mais seca (−18%) choveu mais que o El Niño típico (−25%).
    expect(seasonWarnings(seasonOutlook)).toEqual([
      'El Niño mais seco: clima fora do que foi medido de 2019 a 2026; leia com mais cautela.',
      'Nenhuma quadra de 2019 a 2026 foi tão seca quanto um El Niño típico.',
    ]);
    const drier = { ...seasonOutlook, referenceRainRange: [-0.3, 0.2] as const };
    expect(seasonWarnings(drier)).toHaveLength(1);
  });

  it('explica chuva e calor pelo cenário típico', () => {
    const [rain, heat] = mechanismParagraphs(seasonOutlook).map((p) => p.map((s) => s.text).join(''));
    expect(rain).toBe(
      'Com menos chuva, as horas por raios tendem a cair (−20%), e as por vento e árvores, a cair (−15%).',
    );
    expect(heat).toBe(
      'Com mais calor, o consumo sobe (ventiladores e ar-condicionado), e as falhas de equipamento e sobrecarga tendem a subir (+10%).',
    );
  });
});

describe('perguntas do Sobre', () => {
  it('segue a ordem da v1, com a quadra depois da chance e os produtos antes da privacidade', () => {
    const questions = aboutQuestions(meta, true, 'texto da privacidade').map((x) => x.question);
    expect(questions.indexOf('O que é a perspectiva da quadra chuvosa?')).toBe(5);
    expect(questions.at(-2)).toBe('Por que há produtos nesta página?');
    expect(questions.at(-1)).toBe('A página coleta meus dados?');
  });

  it('orienta sobre aparelhos queimados antes dos produtos, citando a ANEEL e a lei', () => {
    const list = aboutQuestions(meta, true, 'p');
    const i = list.findIndex((x) => x.question === 'O que fazer quando queimar aparelhos eletrônicos?');
    expect(i).toBe(list.length - 3);
    expect(list[i]?.answer).toContain('até 5 anos');
    expect(list[i]?.answer).toContain('167');
    expect(list[i]?.sources?.map((x) => x.url)).toEqual([
      'https://www2.aneel.gov.br/cedoc/ren20211000.html',
      'https://www.enel.com.br/content/dam/enel-br/one-hub-brasil---2018/tarifas-taxas-impostos/cear%C3%A1/Anexo-IV-Ren20211000.pdf',
      'https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm',
    ]);
  });

  it('sem quadra nem produtos, tira as duas perguntas', () => {
    const questions = aboutQuestions({ ...meta, season: null }, false, 'p').map((x) => x.question);
    expect(questions).toHaveLength(10);
    expect(questions).not.toContain('Por que há produtos nesta página?');
  });

  it('responde a chance com o teste final', () => {
    const answer = aboutQuestions(meta, false, 'p').find((x) => x.question === 'Como a chance é calculada?');
    expect(answer?.answer).toContain('previu em média 36% para a semana, e aconteceu em 38% das semanas');
    expect(aboutQuestions(meta, false, 'p')[0]?.answer).toBe(`Não. ${meta.notice}`);
  });
});
