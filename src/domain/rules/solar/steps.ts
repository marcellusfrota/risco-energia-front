import { LIST_LEAD } from './texts.ts';

/** Um passo da calculadora. O `id` fica guardado no histórico do navegador. */
export type StepId = 'cidade' | 'aparelhos' | 'sistema' | 'equipamentos' | 'resultado';

interface Step {
  readonly id: StepId;
  /** Nome curto, no caminho dos passos. */
  readonly name: string;
  readonly title: string;
  /** Para que serve o passo; nulo quando o título basta. */
  readonly lead: string | null;
}

export const STEPS: readonly Step[] = [
  {
    id: 'cidade', name: 'Cidade', title: 'Escolha a sua cidade',
    lead: 'Ela define o sol, o preço da energia e quanto tempo a luz costuma faltar.',
  },
  { id: 'aparelhos', name: 'Aparelhos', title: 'Adicione os seus aparelhos', lead: LIST_LEAD },
  { id: 'sistema', name: 'Sistema', title: 'Escolha o tipo de sistema', lead: 'Você quer continuar ligado à rede da rua?' },
  {
    id: 'equipamentos', name: 'Equipamentos', title: 'Confira os equipamentos',
    lead: 'Já preenchemos com tamanhos comuns. Se você ainda não pesquisou o que comprar, deixe assim e veja o resultado.',
  },
  { id: 'resultado', name: 'Resultado', title: 'Resultado', lead: null },
];

const FIRST: StepId = 'cidade';

export const stepIndex = (id: StepId) => STEPS.findIndex((step) => step.id === id);
export const stepBefore = (id: StepId): StepId | null => STEPS[stepIndex(id) - 1]?.id ?? null;
export const stepAfter = (id: StepId): StepId | null => STEPS[stepIndex(id) + 1]?.id ?? null;

/** O que vai para o histórico, para o botão de voltar do navegador andar entre os passos. */
export const stepState = (passo: StepId) => ({ passo });

export function readStep(state: unknown): StepId {
  if (typeof state !== 'object' || state === null || !('passo' in state)) return FIRST;
  return STEPS.find(({ id }) => id === state.passo)?.id ?? FIRST;
}
