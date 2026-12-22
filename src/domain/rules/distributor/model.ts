import type { Criterion, ModelCheck } from '../../models/distributorData.ts';

export const HORIZON_LABELS = { week: 'Próxima semana', month: 'Próximo mês' } as const;

const NAMES: Readonly<Record<string, string>> = {
  brier_skill: 'Ganho sobre a referência (Brier skill)',
  ic_brier: 'Ganho com margem de erro (intervalo de 95%)',
  ece: 'Calibração (ECE)',
  roc_auc: 'Separação (ROC-AUC)',
};

const LIMIT_WORDS: Readonly<Record<string, string>> = {
  brier_skill: 'acima de',
  ic_brier: 'abaixo de',
  ece: 'até',
  roc_auc: 'a partir de',
};

/** Número do teste em pt-BR, com até 3 casas e o menos tipográfico. */
export function formatMetric(x: number): string {
  return x.toLocaleString('pt-BR', { maximumFractionDigits: 3 }).replace('-', '−');
}

export function criterionName(code: string): string {
  return NAMES[code] ?? code;
}

export function limitText(c: Criterion): string {
  return `${LIMIT_WORDS[c.criterion] ?? 'limite'} ${formatMetric(c.limit)}`;
}

export function resultText(within: boolean): string {
  return within ? 'dentro do critério' : 'fora do critério';
}

/** O que o teste final mediu e como ler a chance desta distribuidora. */
export function modelSentences(model: ModelCheck): string[] {
  const all = [...model.week, ...model.month];
  if (all.length === 0) return ['Ainda não há resultado do teste final para esta distribuidora.'];
  return [
    'O Luzômetro estima a chance de uma interrupção relevante em cada cidade. O teste final mediu essa chance uma única vez, num período que o modelo não tinha visto, nos circuitos desta distribuidora.',
    all.some((c) => !c.within)
      ? 'Onde um critério ficou fora, leia a chance desta distribuidora com mais cautela.'
      : 'Todos os critérios ficaram dentro dos limites que usamos.',
  ];
}
