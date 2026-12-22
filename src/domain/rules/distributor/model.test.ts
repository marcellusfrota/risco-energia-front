import { describe, expect, it } from 'vitest';
import { piratiningaPage } from '../../../test/fixtures-distributors.ts';
import { criterionName, formatMetric, HORIZON_LABELS, limitText, modelSentences, resultText } from './model.ts';

const FIRST = 'O Luzômetro estima a chance de uma interrupção relevante em cada cidade. O teste final mediu essa chance uma única vez, num período que o modelo não tinha visto, nos circuitos desta distribuidora.';

describe('o modelo no teste final', () => {
  it('nomes e limites dos critérios', () => {
    expect(criterionName('ic_brier')).toBe('Ganho com margem de erro (intervalo de 95%)');
    expect(criterionName('brier_skill')).toBe('Ganho sobre a referência (Brier skill)');
    expect(criterionName('ece')).toBe('Calibração (ECE)');
    expect(criterionName('roc_auc')).toBe('Separação (ROC-AUC)');
    expect(criterionName('outro')).toBe('outro');
    expect(limitText({ criterion: 'ece', value: 0.059, limit: 0.05, within: false })).toBe('até 0,05');
    expect(limitText({ criterion: 'roc_auc', value: 0.8, limit: 0.7, within: true })).toBe('a partir de 0,7');
    expect(limitText({ criterion: 'brier_skill', value: 0.2, limit: 0, within: true })).toBe('acima de 0');
    expect(limitText({ criterion: 'ic_brier', value: -0.01, limit: 0, within: true })).toBe('abaixo de 0');
    expect(limitText({ criterion: 'outro', value: 1, limit: 2, within: true })).toBe('limite 2');
  });

  it('números com até 3 casas e o menos tipográfico', () => {
    expect(formatMetric(0.12)).toBe('0,12');
    expect(formatMetric(-0.004)).toBe('−0,004');
    expect(formatMetric(0.12345)).toBe('0,123');
  });

  it('resultado em texto e os nomes dos horizontes', () => {
    expect(resultText(true)).toBe('dentro do critério');
    expect(resultText(false)).toBe('fora do critério');
    expect(HORIZON_LABELS).toEqual({ week: 'Próxima semana', month: 'Próximo mês' });
  });

  it('com um critério fora, a frase de cautela', () => {
    expect(modelSentences(piratiningaPage.model)).toEqual([FIRST, 'Onde um critério ficou fora, leia a chance desta distribuidora com mais cautela.']);
  });

  it('todos dentro', () => {
    const model = { ...piratiningaPage.model, month: piratiningaPage.model.month.map((c) => ({ ...c, within: true })) };
    expect(modelSentences(model)).toEqual([FIRST, 'Todos os critérios ficaram dentro dos limites que usamos.']);
  });

  it('sem critérios, nada a afirmar', () => {
    expect(modelSentences({ week: [], month: [] })).toEqual(['Ainda não há resultado do teste final para esta distribuidora.']);
  });
});
