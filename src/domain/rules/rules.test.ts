import { describe, expect, it } from 'vitest';
import { causeCategory, causeLead, orderedCauses } from './causes.ts';
import { chanceSentence, chanceTexts, cityWideChance } from './chance.ts';
import { hoursComparison } from './hours.ts';
import { rankFromEnd } from './position.ts';
import { privacyText } from './privacy/notice.ts';
import { CENTERED_SCREENS, screenNames, screenOrder } from './screens.ts';
import { forecast, meta } from '../../test/fixtures.ts';
import type { Segment } from '../format/rich.ts';

const plainText = (segments: readonly Segment[]) => segments.map((s) => s.text).join('');

const CITY = { hasSeason: false, hasProducts: false, isState: false, sole: false };

describe('ordem das telas', () => {
  it('na cidade, as dez telas quando há quadra e produtos (sem o mapa)', () => {
    expect(screenOrder({ ...CITY, hasSeason: true, hasProducts: true })).toEqual([
      'horas', 'posicao', 'semana', 'mes', 'quadra', 'meses', 'causas', 'circuitos', 'produtos', 'sobre',
    ]);
  });

  it('no estado, o mapa vem logo antes das cidades', () => {
    expect(screenOrder({ ...CITY, hasSeason: true, hasProducts: true, isState: true })).toEqual([
      'horas', 'mapa', 'posicao', 'semana', 'mes', 'quadra', 'meses', 'causas', 'circuitos', 'produtos', 'sobre',
    ]);
    expect(screenNames(true).mapa).toBe('Mapa');
  });

  it('tira a quadra e os produtos quando não há', () => {
    expect(screenOrder({ ...CITY, isState: true })).not.toContain('quadra');
    expect(screenOrder({ ...CITY, isState: true })).not.toContain('produtos');
  });

  it('na única cidade do estado, sem a posição: não há com quem comparar', () => {
    expect(screenOrder({ ...CITY, hasProducts: true, sole: true })).toEqual([
      'horas', 'semana', 'mes', 'meses', 'causas', 'circuitos', 'produtos', 'sobre',
    ]);
  });

  it('o estado chama posição de Cidades e circuitos de Tabela', () => {
    expect(screenNames(true).posicao).toBe('Cidades');
    expect(screenNames(true).circuitos).toBe('Tabela');
    expect(screenNames(false).posicao).toBe('Posição');
  });

  it('o menu chama as perguntas de F.A.Q.', () => {
    expect(screenNames(false).sobre).toBe('F.A.Q.');
    expect(screenNames(true).sobre).toBe('F.A.Q.');
  });

  it('centraliza só as telas de número; a quadra fica em duas colunas, como meses', () => {
    expect([...CENTERED_SCREENS]).toEqual(['horas', 'posicao', 'semana', 'mes']);
  });
});

describe('comparação das horas com a cidade típica', () => {
  it('no estado, fala da mediana', () => {
    expect(plainText(hoursComparison(null, 12.34, true, 'do Ceará'))).toBe(
      'sem energia. Metade das cidades ficou abaixo de 12,3 horas, e metade acima.',
    );
  });

  it('diz "praticamente igual" abaixo de meia hora de diferença', () => {
    const parts = hoursComparison(12.6, 12.3, false, 'do Ceará');
    expect(parts.find((s) => s.strong)?.text).toBe('praticamente igual');
    expect(plainText(parts)).toBe('sem energia, praticamente igual à cidade típica do Ceará (12,3 h).');
  });

  it('diz quantas horas a mais ou a menos, com o estado da cidade', () => {
    expect(plainText(hoursComparison(20, 12.3, false, 'do Ceará'))).toBe(
      'sem energia. São 7,7 horas a mais que a cidade típica do Ceará (12,3 h).',
    );
    expect(plainText(hoursComparison(6.2, 7.9, false, 'do estado de São Paulo'))).toBe(
      'sem energia. São 1,7 horas a menos que a cidade típica do estado de São Paulo (7,9 h).',
    );
  });
});

describe('posição no estado', () => {
  it('conta do lado mais perto', () => {
    expect(rankFromEnd(3, 168)).toEqual({ rank: 3, side: 'mais' });
    expect(rankFromEnd(84, 168)).toEqual({ rank: 84, side: 'mais' });
    expect(rankFromEnd(168, 168)).toEqual({ rank: 1, side: 'menos' });
  });
});

describe('textos da chance', () => {
  it('semana e próximo mês', () => {
    expect(chanceTexts('semana', forecast, 'Fortaleza', false, 'do Ceará')).toEqual({
      label: 'Próxima semana',
      title: 'Na próxima semana, de 7 a 13 de dezembro de 2026',
      note: 'Média dos circuitos de Fortaleza, ponderada pelos consumidores. Estimativa de 5 de dezembro de 2026.',
    });
    expect(chanceTexts('mes', forecast, 'Ceará', true, 'do Ceará').title).toBe('No próximo mês, janeiro de 2027');
  });

  it('no estado, a média dos circuitos do estado', () => {
    expect(chanceTexts('semana', forecast, 'São Paulo', true, 'do estado de São Paulo').note).toBe(
      'Média dos circuitos do estado de São Paulo, ponderada pelos consumidores. Estimativa de 5 de dezembro de 2026.',
    );
  });

  it('diz "Este mês" quando o mês começa hoje', () => {
    const today = { ...forecast, monthStart: forecast.today };
    expect(chanceTexts('mes', today, 'Ceará', true, 'do Ceará')).toMatchObject({ label: 'Este mês', title: 'Neste mês, janeiro de 2027' });
  });

  it('a frase fala do circuito de um consumidor típico, não da cidade inteira', () => {
    expect(plainText(chanceSentence('de Fortaleza'))).toBe(
      'de chance de faltar luz para 100 ou mais consumidores em pelo menos um dia, no circuito de um consumidor típico de Fortaleza.',
    );
    expect(plainText(chanceSentence('do Ceará'))).toMatch(/no circuito de um consumidor típico do Ceará\.$/);
  });

  it('com mais de um circuito, avisa que na cidade toda a chance é maior', () => {
    expect(cityWideChance(2)).toBe('Na cidade toda, a chance de isso acontecer em algum circuito é maior.');
    expect(cityWideChance(1)).toBeNull();
  });
});

describe('causas', () => {
  it('começa a frase conforme o tamanho da fatia', () => {
    expect(causeLead(0.55)).toBe('A maior parte');
    expect(causeLead(0.45)).toBe('Cerca de metade');
    expect(causeLead(0.44)).toBe('A maior fatia');
  });

  it('ordena pela fatia, com Outras sempre no fim', () => {
    const items = orderedCauses(meta.causes, [0.2, 0.3, 0.1, 0.4]);
    expect(items.map((c) => c.key)).toEqual(['Próprias do sistema', 'Meio ambiente', 'Terceiros', 'Outras']);
  });

  it('associa a categoria pela chave', () => {
    expect(causeCategory('Meio ambiente')).toBe('nature');
    expect(causeCategory('Desconhecida')).toBe('other');
  });
});

describe('privacidade', () => {
  it('com produtos e formulário é o texto do desenho', () => {
    expect(privacyText(true, true)).toBe(
      'A página não usa cookies. No seu aparelho fica só uma cópia do próprio site, sem dados seus, para abrir sem internet. Os números e as fotos dos produtos ' +
        'vêm do servidor do próprio Luzômetro. A loja só recebe algo de você se você clicar num produto, ' +
        'e o Google, se você abrir o formulário de anunciantes.',
    );
  });

  it('se ajusta ao que existe', () => {
    expect(privacyText(true, false)).toMatch(/clicar num produto\.$/);
    expect(privacyText(false, true)).toMatch(/O Google só recebe algo de você pelo formulário/);
    expect(privacyText(false, false)).toBe(
      'A página não usa cookies. No seu aparelho fica só uma cópia do próprio site, sem dados seus, para abrir sem internet. Os números vêm do servidor do próprio Luzômetro.',
    );
  });
});
