import type { Source } from '../rules/about.ts';

/** Endereço de cada assunto; o MCP usa os mesmos nomes na consulta de direitos (D-070). */
export type RightTopicId =
  | 'aparelho-queimado'
  | 'falta-longa'
  | 'limite-de-faltas'
  | 'aviso-da-falta'
  | 'desligamento-programado'
  | 'corte-por-falta-de-pagamento'
  | 'religacao-e-corte-indevido'
  | 'como-reclamar';

/** Um assunto de "Direitos e regras": só regra lida em fonte oficial, com a fonte e a data da conferência. */
export interface RightTopic {
  readonly id: RightTopicId;
  readonly title: string;
  /** Um parágrafo por item. */
  readonly text: readonly string[];
  readonly sources: readonly Source[];
  /** Dia da última conferência (ISO). */
  readonly checkedOn: string;
}
